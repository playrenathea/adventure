from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum

from .vocabulary import Role, SkillType, Status, Zone


class PlayerScope(StrEnum):
    SELF = "Self"
    OPPONENTS = "Opponents"
    ALL = "All"


class Subject(StrEnum):
    ANY = "Any"
    THIS = "This"
    OTHER = "Other"


class PowerParity(StrEnum):
    EVEN = "Even"
    ODD = "Odd"


class Comparison(StrEnum):
    GREATER = ">"
    GREATER_EQUAL = ">="
    LESS = "<"
    LESS_EQUAL = "<="
    EQUAL = "=="
    NOT_EQUAL = "!="


class Aggregation(StrEnum):
    SUM = "sum"
    MAX = "max"
    MIN = "min"


class PassiveEffect(StrEnum):
    DIRECT_POWER = "DirectPower"
    TOTAL_POWER_SET = "TotalPowerSet"
    BLOCK_SILENCE = "BlockSilence"
    BLOCK_PROTECT = "BlockProtect"
    ALLOW_POWERUP_WHEN_SILENCED = "AllowPowerupWhenSilenced"
    RAW_POWER_FROM_ROLE_COUNT = "RawPowerFromRoleCount"
    MISSING_ROLES_FROM_NON_GENERALISTS = "MissingRolesFromNonGeneralists"
    DEFLECT_ACTIVE_SKILL = "DeflectActiveSkill"


class LawEffect(StrEnum):
    ADD_ROLE = "AddRole"
    CLEAR_ROLES = "ClearRoles"
    REMOVE_SKILL_TYPE = "RemoveSkillType"
    RAW_POWER_MIN = "RawPowerMin"
    RAW_POWER_MAX = "RawPowerMax"
    RAW_POWER_SET = "RawPowerSet"
    TOTAL_POWER_MIN = "TotalPowerMin"
    TOTAL_POWER_MAX = "TotalPowerMax"
    DISABLE_POWERUP_WHEN_PROTECTED = "DisablePowerupWhenProtected"
    ALLOW_POWERUP_WHEN_SILENCED = "AllowPowerupWhenSilenced"
    CONDITIONS_FAIL = "ConditionsFail"
    CONDITIONS_PASS = "ConditionsPass"
    FIRST_SKILL_ONLY = "FirstSkillOnly"
    CANCEL_LAWS = "CancelLaws"
    SCOPE_SELF_TO_OPPONENTS = "ScopeSelfToOpponents"
    SCOPE_OPPONENTS_TO_SELF = "ScopeOpponentsToSelf"
    POWERUP_VALUE_SET = "PowerupValueSet"
    REMOVE_TIDAK = "RemoveTidak"


@dataclass(frozen=True, slots=True)
class RawPowerCriterion:
    comparison: Comparison
    value: Value


@dataclass(frozen=True, slots=True)
class RoleFrequencyCriterion:
    filter: Filter
    minimum_frequency: int


@dataclass(frozen=True, slots=True)
class SkillCountCriterion:
    comparison: Comparison
    value: int


@dataclass(frozen=True, slots=True)
class Filter:
    """Declarative card selector.

    Runtime evaluation selects Arena card positions; it does not create a new
    list of card objects. None means that criterion does not constrain the
    selection. Criteria with their own Filter use that Filter as an independent
    reference, not as an inherited subset of this Filter.
    """

    zone: Zone = Zone.ARENA
    scope: PlayerScope = PlayerScope.ALL
    subject: Subject = Subject.ANY
    roles: tuple[Role, ...] | None = None
    role_frequency: RoleFrequencyCriterion | None = None
    raw_power: RawPowerCriterion | None = None
    raw_power_parity: PowerParity | None = None
    skill_types: tuple[SkillType, ...] | None = None
    status: Status | None = None
    exception: Filter | None = None
    skill_count: SkillCountCriterion | None = None


@dataclass(frozen=True, slots=True)
class ActiveLawCount:
    """Return 1 when Arena has an active Law, otherwise 0."""


@dataclass(frozen=True, slots=True)
class CardCount:
    filter: Filter = Filter()


@dataclass(frozen=True, slots=True)
class SkillCount:
    filter: Filter = Filter()
    skill_types: tuple[SkillType, ...] | None = None


@dataclass(frozen=True, slots=True)
class RoleCount:
    filter: Filter
    minimum_frequency: int


Count = CardCount | SkillCount | RoleCount


@dataclass(frozen=True, slots=True)
class RawPowerValue:
    aggregation: Aggregation
    filter: Filter = Filter()


@dataclass(frozen=True, slots=True)
class ScaledValue:
    factor: int
    value: Value


Value = int | RawPowerValue | ScaledValue
NumericExpression = Value | Count | ActiveLawCount


@dataclass(frozen=True, slots=True)
class ComparisonCondition:
    left: NumericExpression
    comparison: Comparison
    right: NumericExpression


@dataclass(frozen=True, slots=True)
class AllOf:
    conditions: tuple[Condition, ...]


@dataclass(frozen=True, slots=True)
class AnyOf:
    conditions: tuple[Condition, ...]


Condition = ComparisonCondition | AllOf | AnyOf


@dataclass(frozen=True, slots=True)
class PowerupSkill:
    value: Value
    count: Count | None = None
    condition: Condition | None = None
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.POWERUP


@dataclass(frozen=True, slots=True)
class SilenceSkill:
    target: Filter
    count: Count | None = None
    condition: Condition | None = None
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.SILENCE


@dataclass(frozen=True, slots=True)
class ProtectSkill:
    target: Filter
    count: Count | None = None
    condition: Condition | None = None
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.PROTECT


@dataclass(frozen=True, slots=True)
class CopySkill:
    source: Filter
    skill_types: tuple[SkillType, ...]
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.COPY


@dataclass(frozen=True, slots=True)
class PassiveSkill:
    effect: PassiveEffect
    value: int | None = None
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.PASSIVE


@dataclass(frozen=True, slots=True)
class LawSkill:
    effect: LawEffect
    role: Role | None = None
    target_skill_type: SkillType | None = None
    value: int | None = None
    text: str = ""

    @property
    def skill_type(self) -> SkillType:
        return SkillType.LAW


Skill = PowerupSkill | SilenceSkill | ProtectSkill | CopySkill | LawSkill | PassiveSkill
