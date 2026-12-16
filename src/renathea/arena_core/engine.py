from __future__ import annotations

from collections.abc import Iterator
from dataclasses import replace

from renathea.core.rules import (
    ActiveLawCount,
    Aggregation,
    AllOf,
    AnyOf,
    CardCount,
    Comparison,
    ComparisonCondition,
    Condition,
    CopySkill,
    Count,
    Filter,
    LawEffect,
    LawSkill,
    PassiveEffect,
    PassiveSkill,
    PlayerScope,
    PowerParity,
    PowerupSkill,
    ProtectSkill,
    RawPowerValue,
    RoleCount,
    RoleFrequencyCriterion,
    ScaledValue,
    SilenceSkill,
    SkillCount,
    Subject,
    Value,
    NumericExpression,
)
from renathea.core.vocabulary import Role, SkillType, Status

from .model import ArenaState, Position


def _available_base_skills(state: ArenaState, position: Position) -> tuple[object, ...]:
    skills = state.class_at(position).skills
    law = _active_law(state)
    if law is not None and law.effect == LawEffect.FIRST_SKILL_ONLY:
        return skills[:1]
    return skills


def _passive_skill(
    state: ArenaState,
    position: Position,
    effect: PassiveEffect,
) -> PassiveSkill | None:
    for skill in _available_base_skills(state, position):
        if isinstance(skill, PassiveSkill) and skill.effect == effect:
            return skill
    return None


def _active_law(state: ArenaState) -> LawSkill | None:
    environment = state.special_environment
    return None if environment is None else environment.active_law


def _technomancer_active(state: ArenaState) -> bool:
    law = _active_law(state)
    return law is not None and law.effect == LawEffect.REMOVE_TIDAK


def effective_scope(
    state: ArenaState,
    scope: PlayerScope,
) -> PlayerScope:
    """Return current player scope after active semantic Law, if any."""

    law = _active_law(state)
    if law is None:
        return scope
    if (
        law.effect == LawEffect.SCOPE_SELF_TO_OPPONENTS
        and scope == PlayerScope.SELF
    ):
        return PlayerScope.OPPONENTS
    if (
        law.effect == LawEffect.SCOPE_OPPONENTS_TO_SELF
        and scope == PlayerScope.OPPONENTS
    ):
        return PlayerScope.SELF
    return scope


def effective_powerup_value(
    state: ArenaState,
    skill: PowerupSkill,
) -> Value:
    """Return current Powerup value after active semantic Law, if any."""

    law = _active_law(state)
    if (
        law is not None
        and law.effect == LawEffect.POWERUP_VALUE_SET
        and law.value is not None
    ):
        return law.value
    return skill.value


def effective_powerup_count(state: ArenaState, skill: PowerupSkill) -> Count | None:
    """Resolve the semantic Count used by both engine and consumers."""
    count = skill.count
    if (
        _technomancer_active(state)
        and isinstance(count, CardCount)
        and count.filter.status == Status.NONE
        and count.filter.exception is None
        and "TIDAK" in skill.text.split()
    ):
        # Status is exclusive: Protected OR Silenced is the complement of None.
        return replace(count, filter=replace(
            count.filter, status=None,
            exception=Filter(zone=count.filter.zone, scope=PlayerScope.ALL, status=Status.NONE),
        ))
    return count


def _generalist_roles(
    state: ArenaState,
    position: Position,
    added_role: Role | None,
    reference_scope: PlayerScope,
    *,
    return_present: bool = False,
) -> tuple[Role, ...]:
    """Return Roles missing from non-Generalists in the Passive reference scope."""

    source_player, _class_index = position
    present: set[Role] = set()

    if reference_scope == PlayerScope.SELF:
        player_indices = (source_player,)
    elif reference_scope == PlayerScope.OPPONENTS:
        player_indices = (
            player_index
            for player_index in range(len(state.arena))
            if player_index != source_player
        )
    else:
        raise ValueError(f"Unsupported Generalist reference scope: {reference_scope}")

    for player_index in player_indices:
        for class_index in range(len(state.arena[player_index])):
            other = (player_index, class_index)
            if _passive_skill(
                state,
                other,
                PassiveEffect.MISSING_ROLES_FROM_NON_GENERALISTS,
            ) is not None:
                continue

            present.update(state.class_at(other).roles)
            if added_role is not None:
                present.add(added_role)

    if return_present:
        return tuple(role for role in Role if role in present)
    return tuple(role for role in Role if role not in present)


def effective_roles(state: ArenaState, position: Position) -> tuple[Role, ...]:
    """Return current effective Roles."""

    roles = state.class_at(position).roles
    law = _active_law(state)

    # ClearRoles is a final global Role rule and can skip Passive work entirely.
    if law is not None and law.effect == LawEffect.CLEAR_ROLES:
        return ()

    added_role = (
        law.role
        if (
            law is not None
            and law.effect == LawEffect.ADD_ROLE
            and law.role is not None
        )
        else None
    )

    # The Arena scan exists only for cards carrying this Passive. Generalists
    # ignore every card carrying the same Passive, so multiple Generalists do
    # not recursively read one another.
    generalist_passive = _passive_skill(
        state,
        position,
        PassiveEffect.MISSING_ROLES_FROM_NON_GENERALISTS,
    )
    if generalist_passive is not None:
        reference_scope = (
            PlayerScope.OPPONENTS
            if (
                law is not None
                and law.effect == LawEffect.SCOPE_SELF_TO_OPPONENTS
            )
            else PlayerScope.SELF
        )
        roles = _generalist_roles(
            state,
            position,
            added_role,
            reference_scope,
            return_present=(
                law is not None
                and law.effect == LawEffect.REMOVE_TIDAK
                and "TIDAK" in generalist_passive.text
            ),
        )

    if added_role is None or added_role in roles:
        return roles
    return (*roles, added_role)


def _prepare_copied_skills(state: ArenaState) -> None:
    """Build copied Skill references once; base Skills are the only copy source."""

    if not state.has_copy_skill or state.copied_skills is not None:
        return

    # Empty dict is also the in-progress sentinel. Filter skill checks during
    # preparation therefore see base Skills only, enforcing no copy-chain.
    state.copied_skills = {}
    copied_by_position: dict[Position, tuple[object, ...]] = {}

    for position in state.positions():
        collected: list[object] = []
        for copy_skill in state.class_at(position).skills:
            if not isinstance(copy_skill, CopySkill):
                continue

            source_filter = (
                copy_skill.source.exception
                if (
                    _technomancer_active(state)
                    and "TIDAK" in copy_skill.text
                    and copy_skill.source.exception is not None
                )
                else copy_skill.source
            )
            for source_position in iter_filter_matches(
                state,
                source_filter,
                position,
            ):
                for source_skill in state.class_at(source_position).skills:
                    if isinstance(source_skill, CopySkill):
                        continue
                    if source_skill.skill_type in copy_skill.skill_types:
                        collected.append(source_skill)

        if collected:
            copied_by_position[position] = tuple(collected)

    state.copied_skills = copied_by_position


def effective_skills(state: ArenaState, position: Position) -> tuple[object, ...]:
    """Return current effective Skills, including one-pass Copy results."""

    skills = _available_base_skills(state, position)
    law = _active_law(state)
    # Copy itself occupies slot one; no derived skill survives this Law.
    if law is not None and law.effect == LawEffect.FIRST_SKILL_ONLY:
        return skills

    # No-Copy Arenas stay on the original path: no derived collection exists.
    if state.has_copy_skill:
        _prepare_copied_skills(state)
        assert state.copied_skills is not None
        copied = state.copied_skills.get(position)
        if copied:
            skills = (*skills, *copied)

    law = _active_law(state)
    if (
        law is None
        or law.effect != LawEffect.REMOVE_SKILL_TYPE
        or law.target_skill_type is None
    ):
        return skills
    return tuple(
        skill for skill in skills
        if skill.skill_type != law.target_skill_type
    )


def effective_raw_power(state: ArenaState, position: Position) -> int:
    """Return current effective Raw Power."""

    raw_power = state.class_at(position).raw_power
    if _passive_skill(
        state,
        position,
        PassiveEffect.RAW_POWER_FROM_ROLE_COUNT,
    ) is not None:
        player_index, _class_index = position
        scope = effective_scope(state, PlayerScope.SELF)
        roles = {
            role
            for owner, player_arena in enumerate(state.arena)
            if (owner == player_index) == (scope == PlayerScope.SELF)
            for class_index in range(len(player_arena))
            for role in effective_roles(state, (owner, class_index))
        }
        raw_power = len(roles)

    law = _active_law(state)
    if law is None or law.value is None:
        return raw_power
    if law.effect == LawEffect.RAW_POWER_MIN:
        return max(raw_power, law.value)
    if law.effect == LawEffect.RAW_POWER_MAX:
        return min(raw_power, law.value)
    if law.effect == LawEffect.RAW_POWER_SET:
        return law.value
    return raw_power


def _compare(left: int, comparison: Comparison, right: int) -> bool:
    if comparison == Comparison.GREATER:
        return left > right
    if comparison == Comparison.GREATER_EQUAL:
        return left >= right
    if comparison == Comparison.LESS:
        return left < right
    if comparison == Comparison.LESS_EQUAL:
        return left <= right
    if comparison == Comparison.EQUAL:
        return left == right
    if comparison == Comparison.NOT_EQUAL:
        return left != right
    raise ValueError(f"Unsupported comparison: {comparison}")


def _scope_matches(
    position: Position,
    source: Position,
    scope: PlayerScope,
) -> bool:
    player_index, _class_index = position
    source_player, _source_class = source

    if scope == PlayerScope.SELF:
        return player_index == source_player
    if scope == PlayerScope.OPPONENTS:
        return player_index != source_player
    if scope == PlayerScope.ALL:
        return True
    raise ValueError(f"Unsupported scope: {scope}")


def _subject_matches(
    position: Position,
    source: Position,
    subject: Subject,
) -> bool:
    if subject == Subject.ANY:
        return True
    if subject == Subject.THIS:
        return position == source
    if subject == Subject.OTHER:
        return position != source
    raise ValueError(f"Unsupported subject: {subject}")


def _candidate_positions(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
) -> Iterator[Position]:
    """Yield positions satisfying only the general scope + subject boundary."""

    source_player, _source_class = source
    scope = card_filter.scope
    environment = state.special_environment
    if environment is not None:
        law = environment.active_law
        if (
            law.effect == LawEffect.SCOPE_SELF_TO_OPPONENTS
            and scope == PlayerScope.SELF
        ):
            scope = PlayerScope.OPPONENTS
        elif (
            law.effect == LawEffect.SCOPE_OPPONENTS_TO_SELF
            and scope == PlayerScope.OPPONENTS
        ):
            scope = PlayerScope.SELF

    if card_filter.subject == Subject.THIS:
        if _scope_matches(source, source, scope):
            yield source
        return

    if scope == PlayerScope.SELF:
        player_indices = (source_player,)
    elif scope == PlayerScope.OPPONENTS:
        player_indices = (
            player_index
            for player_index in range(len(state.arena))
            if player_index != source_player
        )
    elif scope == PlayerScope.ALL:
        player_indices = range(len(state.arena))
    else:
        raise ValueError(f"Unsupported scope: {scope}")

    for player_index in player_indices:
        for class_index in range(len(state.arena[player_index])):
            position = (player_index, class_index)
            if _subject_matches(position, source, card_filter.subject):
                yield position


def _prepare_filter_raw_power_rhs(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
) -> dict[Filter, int]:
    """Precompute dynamic Raw Power RHS values for one Filter tree."""

    prepared: dict[Filter, int] = {}

    def prepare(current: Filter) -> None:
        if current.raw_power is not None:
            prepared[current] = evaluate_value(
                state,
                current.raw_power.value,
                source,
            )
        if current.exception is not None:
            prepare(current.exception)

    prepare(card_filter)
    return prepared


def _prepare_filter_role_matches(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
    *,
    frequency_cache: dict[Filter, RoleFrequencies],
) -> dict[Filter, tuple[Role, ...]]:
    """Precompute RoleFrequency matches for one Filter tree."""

    prepared: dict[Filter, tuple[Role, ...]] = {}

    def prepare(current: Filter) -> None:
        criterion = current.role_frequency
        if criterion is not None:
            frequencies = role_frequencies(
                state,
                criterion.filter,
                source,
                cache=frequency_cache,
            )
            prepared[current] = matching_roles(
                frequencies,
                criterion.minimum_frequency,
            )
        if current.exception is not None:
            prepare(current.exception)

    prepare(card_filter)
    return prepared


def _matches_filter_criteria(
    state: ArenaState,
    position: Position,
    card_filter: Filter,
    source: Position,
    *,
    raw_power_rhs_by_filter: dict[Filter, int],
    role_matches_by_filter: dict[Filter, tuple[Role, ...]],
) -> bool:
    if card_filter.role_frequency is not None:
        selected_roles = role_matches_by_filter[card_filter]
        if not any(
            role in selected_roles
            for role in effective_roles(state, position)
        ):
            return False

    if card_filter.roles is not None:
        if not any(
            role in card_filter.roles
            for role in effective_roles(state, position)
        ):
            return False

    if card_filter.raw_power is not None:
        criterion = card_filter.raw_power
        raw_power_rhs = raw_power_rhs_by_filter[card_filter]
        if not _compare(
            effective_raw_power(state, position),
            criterion.comparison,
            raw_power_rhs,
        ):
            return False

    if card_filter.raw_power_parity is not None:
        raw_power = effective_raw_power(state, position)
        if (
            card_filter.raw_power_parity == PowerParity.EVEN
            and raw_power % 2 != 0
        ):
            return False
        if (
            card_filter.raw_power_parity == PowerParity.ODD
            and raw_power % 2 == 0
        ):
            return False

    if card_filter.skill_count is not None:
        criterion = card_filter.skill_count
        if not _compare(
            len(effective_skills(state, position)),
            criterion.comparison,
            criterion.value,
        ):
            return False

    if card_filter.skill_types is not None:
        if not any(
            skill.skill_type in card_filter.skill_types
            for skill in effective_skills(state, position)
        ):
            return False

    if (
        card_filter.status is not None
        and state.status_at(position) != card_filter.status
    ):
        return False

    if (
        card_filter.exception is not None
        and _position_matches_filter(
            state,
            position,
            card_filter.exception,
            source,
            raw_power_rhs_by_filter=raw_power_rhs_by_filter,
            role_matches_by_filter=role_matches_by_filter,
        )
    ):
        return False

    return True


def _position_matches_filter(
    state: ArenaState,
    position: Position,
    card_filter: Filter,
    source: Position,
    *,
    raw_power_rhs_by_filter: dict[Filter, int],
    role_matches_by_filter: dict[Filter, tuple[Role, ...]],
) -> bool:
    """Evaluate one position against a complete Filter.

    Top-level iteration already enforces scope + subject before checking
    criteria. This helper exists for nested Filters such as exception, where a
    single candidate must be checked against that nested Filter's own boundary.
    """

    scope = card_filter.scope
    environment = state.special_environment
    if environment is not None:
        law = environment.active_law
        if (
            law.effect == LawEffect.SCOPE_SELF_TO_OPPONENTS
            and scope == PlayerScope.SELF
        ):
            scope = PlayerScope.OPPONENTS
        elif (
            law.effect == LawEffect.SCOPE_OPPONENTS_TO_SELF
            and scope == PlayerScope.OPPONENTS
        ):
            scope = PlayerScope.SELF

    if not _scope_matches(position, source, scope):
        return False
    if not _subject_matches(position, source, card_filter.subject):
        return False

    return _matches_filter_criteria(
        state,
        position,
        card_filter,
        source,
        raw_power_rhs_by_filter=raw_power_rhs_by_filter,
        role_matches_by_filter=role_matches_by_filter,
    )


def _filter_tree_has_raw_power(card_filter: Filter) -> bool:
    return (
        card_filter.raw_power is not None
        or (
            card_filter.exception is not None
            and _filter_tree_has_raw_power(card_filter.exception)
        )
    )


def _filter_tree_has_role_frequency(card_filter: Filter) -> bool:
    return (
        card_filter.role_frequency is not None
        or (
            card_filter.exception is not None
            and _filter_tree_has_role_frequency(card_filter.exception)
        )
    )


def iter_filter_matches(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
) -> Iterator[Position]:
    """Stream deterministic Filter matches without a target collection."""

    raw_power_rhs_by_filter = (
        _prepare_filter_raw_power_rhs(state, card_filter, source)
        if _filter_tree_has_raw_power(card_filter)
        else {}
    )

    if _filter_tree_has_role_frequency(card_filter):
        role_frequency_cache: dict[Filter, RoleFrequencies] = {}
        role_matches_by_filter = _prepare_filter_role_matches(
            state,
            card_filter,
            source,
            frequency_cache=role_frequency_cache,
        )
    else:
        role_matches_by_filter = {}

    for position in _candidate_positions(state, card_filter, source):
        if _matches_filter_criteria(
            state,
            position,
            card_filter,
            source,
            raw_power_rhs_by_filter=raw_power_rhs_by_filter,
            role_matches_by_filter=role_matches_by_filter,
        ):
            yield position


def evaluate_filter(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
) -> tuple[Position, ...]:
    """Materialize Filter matches for tests/debugging.

    Runtime resolution uses iter_filter_matches() directly.
    """

    return tuple(iter_filter_matches(state, card_filter, source))


def _filter_uses_status(card_filter: Filter) -> bool:
    if card_filter.status is not None:
        return True
    if card_filter.role_frequency is not None and _filter_uses_status(
        card_filter.role_frequency.filter
    ):
        return True
    if card_filter.raw_power is not None and _numeric_expression_uses_status(
        card_filter.raw_power.value
    ):
        return True
    return (
        card_filter.exception is not None
        and _filter_uses_status(card_filter.exception)
    )


def _numeric_expression_uses_status(expression: NumericExpression) -> bool:
    if isinstance(expression, int):
        return False
    if isinstance(expression, ScaledValue):
        return _numeric_expression_uses_status(expression.value)
    if isinstance(expression, RawPowerValue):
        return _filter_uses_status(expression.filter)
    if isinstance(expression, (CardCount, SkillCount, RoleCount)):
        return _filter_uses_status(expression.filter)
    raise TypeError(
        f"Unsupported NumericExpression: {type(expression).__name__}"
    )


def _condition_uses_status(condition: Condition) -> bool:
    if isinstance(condition, ComparisonCondition):
        return (
            _numeric_expression_uses_status(condition.left)
            or _numeric_expression_uses_status(condition.right)
        )
    if isinstance(condition, (AllOf, AnyOf)):
        return any(_condition_uses_status(child) for child in condition.conditions)
    raise TypeError(f"Unsupported Condition: {type(condition).__name__}")


def _validate_action_skill(skill: object) -> None:
    condition = getattr(skill, "condition", None)
    if condition is not None and _condition_uses_status(condition):
        raise NotImplementedError(
            "status-dependent Silence/Protect conditions belong to Pool 4"
        )
    if getattr(skill, "count", None) is not None:
        raise NotImplementedError(
            "Count on Silence/Protect belongs to a later capability loop"
        )


def _validate_resolve_filter(card_filter: Filter) -> None:
    if card_filter.status is not None:
        raise NotImplementedError(
            "status-dependent Silence/Protect targeting belongs to Pool 4"
        )
    if card_filter.exception is not None:
        _validate_resolve_filter(card_filter.exception)


def _validate_powerup_skill(skill: PowerupSkill) -> None:
    if skill.count is not None and not isinstance(
        skill.count,
        (CardCount, SkillCount, RoleCount),
    ):
        raise NotImplementedError(
            "unsupported Powerup Count type"
        )


def evaluate_value(
    state: ArenaState,
    value: Value,
    source: Position,
) -> int:
    """Evaluate one numeric Value against current effective Arena state."""

    if isinstance(value, int):
        return value

    if isinstance(value, ScaledValue):
        return value.factor * evaluate_value(state, value.value, source)

    if isinstance(value, RawPowerValue):
        if value.aggregation == Aggregation.SUM:
            total = 0
            for position in iter_filter_matches(state, value.filter, source):
                total += effective_raw_power(state, position)
            return total

        extreme: int | None = None
        for position in iter_filter_matches(state, value.filter, source):
            raw_power = effective_raw_power(state, position)
            if extreme is None:
                extreme = raw_power
            elif value.aggregation == Aggregation.MAX:
                extreme = max(extreme, raw_power)
            elif value.aggregation == Aggregation.MIN:
                extreme = min(extreme, raw_power)
            else:
                raise ValueError(f"Unsupported aggregation: {value.aggregation}")

        return 0 if extreme is None else extreme

    raise TypeError(f"Unsupported Value: {type(value).__name__}")


RoleFrequencies = tuple[int, ...]
_ROLE_INDEX = {role: index for index, role in enumerate(Role)}


def role_frequencies(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
    *,
    cache: dict[Filter, RoleFrequencies] | None = None,
) -> RoleFrequencies:
    """Count effective Role frequency over one explicit reference Filter."""

    if cache is not None and card_filter in cache:
        return cache[card_filter]

    counts = [0] * len(Role)

    for position in iter_filter_matches(state, card_filter, source):
        for role in effective_roles(state, position):
            counts[_ROLE_INDEX[role]] += 1

    frequencies = tuple(counts)
    if cache is not None:
        cache[card_filter] = frequencies
    return frequencies


def matching_roles(
    frequencies: RoleFrequencies,
    minimum_frequency: int,
) -> tuple[Role, ...]:
    """Return Roles meeting a positive minimum frequency in enum order."""

    if minimum_frequency < 1:
        raise ValueError("minimum_frequency must be at least 1")
    if len(frequencies) != len(Role):
        raise ValueError("RoleFrequencies must contain one counter per Role")

    return tuple(
        role
        for role, frequency in zip(Role, frequencies, strict=True)
        if frequency >= minimum_frequency
    )


def evaluate_card_count(
    state: ArenaState,
    count: CardCount,
    source: Position,
) -> int:
    """Count cards matching a Filter in the current resolved Arena state."""

    return sum(1 for _position in iter_filter_matches(state, count.filter, source))


def evaluate_skill_count(
    state: ArenaState,
    count: SkillCount,
    source: Position,
) -> int:
    """Count matching Skill instances on cards selected by Filter."""

    total = 0
    for position in iter_filter_matches(state, count.filter, source):
        for skill in effective_skills(state, position):
            if count.skill_types is None or skill.skill_type in count.skill_types:
                total += 1
    return total


def evaluate_role_count(
    state: ArenaState,
    count: RoleCount,
    source: Position,
    *,
    cache: dict[Filter, RoleFrequencies] | None = None,
) -> int:
    """Count distinct Roles meeting the requested minimum frequency."""

    frequencies = role_frequencies(
        state,
        count.filter,
        source,
        cache=cache,
    )
    return len(matching_roles(frequencies, count.minimum_frequency))


def evaluate_count(
    state: ArenaState,
    count: Count,
    source: Position,
    *,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
) -> int:
    """Evaluate one declarative Count through the shared Count entrypoint."""

    if isinstance(count, CardCount):
        return evaluate_card_count(state, count, source)
    if isinstance(count, SkillCount):
        return evaluate_skill_count(state, count, source)
    if isinstance(count, RoleCount):
        return evaluate_role_count(
            state,
            count,
            source,
            cache=role_frequency_cache,
        )
    raise TypeError(f"Unsupported Count: {type(count).__name__}")



def evaluate_numeric_expression(
    state: ArenaState,
    expression: NumericExpression,
    source: Position,
    *,
    numeric_cache: dict[NumericExpression, int] | None = None,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
) -> int:
    """Evaluate one numeric expression with optional local memoization."""

    if numeric_cache is not None and expression in numeric_cache:
        return numeric_cache[expression]

    if isinstance(expression, ActiveLawCount):
        result = 1 if state.special_environment is not None else 0
    elif isinstance(expression, (int, RawPowerValue, ScaledValue)):
        result = evaluate_value(state, expression, source)
    elif isinstance(expression, (CardCount, SkillCount, RoleCount)):
        result = evaluate_count(
            state,
            expression,
            source,
            role_frequency_cache=role_frequency_cache,
        )
    else:
        raise TypeError(
            f"Unsupported NumericExpression: {type(expression).__name__}"
        )

    if numeric_cache is not None:
        numeric_cache[expression] = result
    return result


def evaluate_condition(
    state: ArenaState,
    condition: Condition,
    source: Position,
    *,
    numeric_cache: dict[NumericExpression, int] | None = None,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
    remove_tidak: bool = False,
) -> bool:
    """Evaluate a pure declarative Condition against current Arena state."""

    law = _active_law(state)
    if law is not None and law.effect == LawEffect.CONDITIONS_FAIL:
        return False
    if law is not None and law.effect == LawEffect.CONDITIONS_PASS:
        return True

    if numeric_cache is None:
        numeric_cache = {}
    if role_frequency_cache is None:
        role_frequency_cache = {}

    if isinstance(condition, ComparisonCondition):
        left = evaluate_numeric_expression(
            state,
            condition.left,
            source,
            numeric_cache=numeric_cache,
            role_frequency_cache=role_frequency_cache,
        )
        right = evaluate_numeric_expression(
            state,
            condition.right,
            source,
            numeric_cache=numeric_cache,
            role_frequency_cache=role_frequency_cache,
        )
        if remove_tidak:
            return left > right
        return _compare(left, condition.comparison, right)

    if isinstance(condition, AllOf):
        return all(
            evaluate_condition(
                state,
                child,
                source,
                numeric_cache=numeric_cache,
                role_frequency_cache=role_frequency_cache,
                remove_tidak=remove_tidak,
            )
            for child in condition.conditions
        )

    if isinstance(condition, AnyOf):
        return any(
            evaluate_condition(
                state,
                child,
                source,
                numeric_cache=numeric_cache,
                role_frequency_cache=role_frequency_cache,
                remove_tidak=remove_tidak,
            )
            for child in condition.conditions
        )

    raise TypeError(f"Unsupported Condition: {type(condition).__name__}")


def _skill_condition_met(
    state: ArenaState,
    skill: PowerupSkill | SilenceSkill | ProtectSkill,
    source: Position,
    *,
    numeric_cache: dict[NumericExpression, int] | None = None,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
) -> bool:
    if skill.condition is None:
        return True

    law = _active_law(state)
    remove_tidak = (
        law is not None
        and law.effect == LawEffect.REMOVE_TIDAK
        and "TIDAK" in skill.text
    )
    return evaluate_condition(
        state,
        skill.condition,
        source,
        numeric_cache=numeric_cache,
        role_frequency_cache=role_frequency_cache,
        remove_tidak=remove_tidak,
    )


def skill_condition_met(
    state: ArenaState,
    skill: PowerupSkill | SilenceSkill | ProtectSkill,
    source: Position,
    *,
    numeric_cache: dict[NumericExpression, int] | None = None,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
) -> bool:
    """Return the effective condition result for one active skill."""

    return _skill_condition_met(
        state,
        skill,
        source,
        numeric_cache=numeric_cache,
        role_frequency_cache=role_frequency_cache,
    )


def _powerup_allowed(
    state: ArenaState,
    position: Position,
) -> bool:
    law = _active_law(state)
    if (
        law is not None
        and law.effect == LawEffect.REMOVE_SKILL_TYPE
        and law.target_skill_type == SkillType.POWERUP
    ):
        return False

    status = state.status_at(position)

    if (
        law is not None
        and law.effect == LawEffect.DISABLE_POWERUP_WHEN_PROTECTED
        and status == Status.PROTECTED
    ):
        return False
    if status == Status.SILENCED:
        if (
            law is not None
            and law.effect == LawEffect.ALLOW_POWERUP_WHEN_SILENCED
        ):
            return True
        if _passive_skill(
            state,
            position,
            PassiveEffect.ALLOW_POWERUP_WHEN_SILENCED,
        ) is not None:
            return True
        return False
    return True


def powerup_allowed(
    state: ArenaState,
    position: Position,
) -> bool:
    """Return canonical Powerup eligibility for one card."""

    return _powerup_allowed(state, position)


def powerup_contribution_at(
    state: ArenaState,
    position: Position,
    skill: PowerupSkill,
    *,
    numeric_cache: dict[NumericExpression, int] | None = None,
    role_frequency_cache: dict[Filter, RoleFrequencies] | None = None,
) -> int:
    """Return one Powerup skill's current contribution."""

    _validate_powerup_skill(skill)

    if not _powerup_allowed(state, position):
        return 0

    if not _skill_condition_met(
        state,
        skill,
        position,
        numeric_cache=numeric_cache,
        role_frequency_cache=role_frequency_cache,
    ):
        return 0

    value_expression = skill.value
    environment = state.special_environment
    if environment is not None:
        law = environment.active_law
        if (
            law.effect == LawEffect.POWERUP_VALUE_SET
            and law.value is not None
        ):
            value_expression = law.value

    value = evaluate_numeric_expression(
        state,
        value_expression,
        position,
        numeric_cache=numeric_cache,
        role_frequency_cache=role_frequency_cache,
    )
    count = effective_powerup_count(state, skill)
    multiplier = (
        evaluate_numeric_expression(
            state,
            count,
            position,
            numeric_cache=numeric_cache,
            role_frequency_cache=role_frequency_cache,
        )
        if count is not None
        else 1
    )
    return value * multiplier


def _deflector_positions(state: ArenaState) -> set[Position] | None:
    """Return Deflector positions, allocating a set only when one exists."""

    found: set[Position] | None = None

    for player_index, player_arena in enumerate(state.arena):
        for class_index, class_definition in enumerate(player_arena):
            for skill in _available_base_skills(state, (player_index, class_index)):
                if (
                    isinstance(skill, PassiveSkill)
                    and skill.effect == PassiveEffect.DEFLECT_ACTIVE_SKILL
                ):
                    if found is None:
                        found = set()
                    found.add((player_index, class_index))
                    break
    return found


def _iter_deflected_targets(
    state: ArenaState,
    card_filter: Filter,
    source: Position,
    deflectors: set[Position],
) -> Iterator[Position]:
    """Stream targets after Deflector redirects matching hits to the source."""

    reflected = False
    source_already_targeted = False

    for target in iter_filter_matches(state, card_filter, source):
        if target in deflectors:
            reflected = True
            continue
        if target == source:
            source_already_targeted = True
        yield target

    if reflected and not source_already_targeted:
        yield source


def _apply_silence(state: ArenaState, target: Position) -> None:
    passive = _passive_skill(state, target, PassiveEffect.BLOCK_SILENCE)
    if passive is not None:
        if not (_technomancer_active(state) and "TIDAK" in passive.text):
            return
    if state.status_at(target) != Status.PROTECTED:
        state.set_status(target, Status.SILENCED)


def _apply_protect(state: ArenaState, target: Position) -> None:
    passive = _passive_skill(state, target, PassiveEffect.BLOCK_PROTECT)
    if passive is not None:
        if not (_technomancer_active(state) and "TIDAK" in passive.text):
            return
    state.set_status(target, Status.PROTECTED)


def resolve(state: ArenaState) -> None:
    """Resolve Silence/Protect in-place.

    Pool 1-2 are intentionally player-order independent. Targets are streamed
    and effects are applied immediately.
    """

    deflectors = _deflector_positions(state)

    for player_index, player_arena in enumerate(state.arena):
        for class_index in range(len(player_arena)):
            source = (player_index, class_index)

            for skill in effective_skills(state, source):
                if isinstance(skill, SilenceSkill):
                    _validate_action_skill(skill)
                    _validate_resolve_filter(skill.target)
                    if not _skill_condition_met(state, skill, source):
                        continue
                    target_filter = (
                        skill.target.exception
                        if (
                            _technomancer_active(state)
                            and "TIDAK" in skill.text
                            and skill.target.exception is not None
                        )
                        else skill.target
                    )
                    if deflectors is None:
                        for target in iter_filter_matches(state, target_filter, source):
                            _apply_silence(state, target)
                    else:
                        for target in _iter_deflected_targets(
                            state,
                            target_filter,
                            source,
                            deflectors,
                        ):
                            _apply_silence(state, target)

                elif isinstance(skill, ProtectSkill):
                    _validate_action_skill(skill)
                    _validate_resolve_filter(skill.target)
                    if not _skill_condition_met(state, skill, source):
                        continue
                    if deflectors is None:
                        for target in iter_filter_matches(state, skill.target, source):
                            _apply_protect(state, target)
                    else:
                        for target in _iter_deflected_targets(
                            state,
                            skill.target,
                            source,
                            deflectors,
                        ):
                            _apply_protect(state, target)

                elif isinstance(skill, PowerupSkill):
                    _validate_powerup_skill(skill)

                elif isinstance(skill, (CopySkill, LawSkill, PassiveSkill)):
                    continue

                else:
                    raise TypeError(
                        f"Unsupported Arena skill: {type(skill).__name__}"
                    )


def powerup_at(state: ArenaState, position: Position) -> int:
    # Current Arena rule: Silenced cards do not evaluate Powerup at all.
    # Future Law/Passive exceptions should override this gate here rather than
    # changing Count/Value evaluation semantics.
    if not _powerup_allowed(state, position):
        return 0

    total = 0
    numeric_cache: dict[NumericExpression, int] = {}
    role_frequency_cache: dict[Filter, RoleFrequencies] = {}

    for skill in effective_skills(state, position):
        if not isinstance(skill, PowerupSkill):
            continue

        total += powerup_contribution_at(
            state,
            position,
            skill,
            numeric_cache=numeric_cache,
            role_frequency_cache=role_frequency_cache,
        )

    return total


def passive_power_at(state: ArenaState, position: Position) -> int:
    """Return direct Power contributed by current Passive mechanics."""

    passive = _passive_skill(state, position, PassiveEffect.DIRECT_POWER)
    if passive is None or passive.value is None:
        return 0
    return passive.value


def effective_power_at(state: ArenaState, position: Position) -> int:
    return (
        effective_raw_power(state, position)
        + powerup_at(state, position)
        + passive_power_at(state, position)
    )


def finalize_player_total(
    state: ArenaState,
    player_index: int,
    subtotal: int,
) -> int:
    """Apply final Total Power rules exactly once after card Power is summed."""

    if not 0 <= player_index < len(state.arena):
        raise IndexError("player_index outside Arena")

    # The explicit owner reference is transformed by Giver, just like Self filters.
    scope = effective_scope(state, PlayerScope.SELF)
    for owner, player_arena in enumerate(state.arena):
        if (scope == PlayerScope.SELF and owner != player_index) or (
            scope == PlayerScope.OPPONENTS and owner == player_index
        ):
            continue
        for index in range(len(player_arena)):
            passive = _passive_skill(state, (owner, index), PassiveEffect.TOTAL_POWER_SET)
            if passive is not None and passive.value is not None:
                subtotal = passive.value
    law = _active_law(state)
    if law is None or law.value is None:
        return subtotal
    if law.effect == LawEffect.TOTAL_POWER_MIN:
        return max(subtotal, law.value)
    if law.effect == LawEffect.TOTAL_POWER_MAX:
        return min(subtotal, law.value)
    return subtotal


def player_total_power(state: ArenaState, player_index: int) -> int:
    """Return one player's canonical final Total Power."""

    subtotal = sum(
        effective_power_at(state, (player_index, class_index))
        for class_index in range(len(state.arena[player_index]))
    )
    return finalize_player_total(state, player_index, subtotal)


def compare(state: ArenaState) -> list[int]:
    """Compare phase: return canonical final Total Power for each player."""

    return [
        player_total_power(state, player_index)
        for player_index in range(len(state.arena))
    ]


def resolve_arena(state: ArenaState) -> list[int]:
    """Convenience Arena flow after Deploy: Resolve -> Compare."""

    resolve(state)
    return compare(state)
