from __future__ import annotations

from dataclasses import dataclass, field

from renathea.core.definitions import ClassDefinition
from renathea.core.rules import CopySkill, LawEffect, LawSkill
from renathea.core.vocabulary import Status

from .validation import validate_arena_classes


Position = tuple[int, int]


@dataclass(frozen=True, slots=True)
class SpecialEnvironment:
    active_law: LawSkill


def discover_arena_features(
    arena: list[list[ClassDefinition]],
) -> tuple[LawSkill | None, bool]:
    """Discover base continuous features in one Deploy scan."""

    found_law: LawSkill | None = None
    multiple_laws = False
    has_copy = False

    for player_arena in arena:
        for class_definition in player_arena:
            for skill in class_definition.skills:
                if isinstance(skill, LawSkill):
                    if found_law is None:
                        found_law = skill
                    else:
                        multiple_laws = True
                elif isinstance(skill, CopySkill):
                    has_copy = True

    active_law = None if multiple_laws else found_law
    if active_law is not None and active_law.effect == LawEffect.CANCEL_LAWS:
        active_law = None
    return active_law, has_copy


def discover_active_law(
    arena: list[list[ClassDefinition]],
) -> LawSkill | None:
    """Return the single active Law after Deploy."""

    return discover_arena_features(arena)[0]


@dataclass(slots=True)
class ArenaState:
    """Arena runtime state after Deploy.

    arena[player_index][class_index] stores immutable ClassDefinition objects.
    status mirrors the same shape and stores mutable runtime status only.
    """

    arena: list[list[ClassDefinition]]
    status: list[list[Status]] = field(init=False)
    special_environment: SpecialEnvironment | None = field(init=False, default=None)
    has_copy_skill: bool = field(init=False, default=False)
    copied_skills: dict[Position, tuple[object, ...]] | None = field(
        init=False,
        default=None,
    )

    def __post_init__(self) -> None:
        validate_arena_classes(self.arena)
        self.status = [
            [Status.NONE for _class_definition in player_arena]
            for player_arena in self.arena
        ]
        active_law, self.has_copy_skill = discover_arena_features(self.arena)
        if active_law is not None:
            self.special_environment = SpecialEnvironment(active_law)

    def positions(self) -> tuple[Position, ...]:
        return tuple(
            (player_index, class_index)
            for player_index, player_arena in enumerate(self.arena)
            for class_index, _class_definition in enumerate(player_arena)
        )

    def class_at(self, position: Position) -> ClassDefinition:
        player_index, class_index = position
        return self.arena[player_index][class_index]

    def status_at(self, position: Position) -> Status:
        player_index, class_index = position
        return self.status[player_index][class_index]

    def set_status(self, position: Position, status: Status) -> None:
        player_index, class_index = position
        self.status[player_index][class_index] = status
