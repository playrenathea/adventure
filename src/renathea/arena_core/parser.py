from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from renathea.core.definitions import ClassDefinition
from renathea.core.rules import (
    ActiveLawCount,
    Aggregation,
    AllOf,
    AnyOf,
    CardCount,
    Comparison,
    ComparisonCondition,
    CopySkill,
    Filter,
    LawEffect,
    LawSkill,
    PassiveEffect,
    PassiveSkill,
    PlayerScope,
    PowerParity,
    PowerupSkill,
    ProtectSkill,
    RawPowerCriterion,
    RawPowerValue,
    RoleCount,
    RoleFrequencyCriterion,
    ScaledValue,
    SilenceSkill,
    SkillCount,
    SkillCountCriterion,
    Subject,
)
from renathea.core.vocabulary import Role, SkillType, Status, Zone


SCHEMA_VERSION = 1
_ARENA_POOLS = {1, 2}


class CatalogParseError(ValueError):
    pass


def _object(value: Any, path: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise CatalogParseError(f"{path} must be an object")
    return value


def _list(value: Any, path: str) -> list[Any]:
    if not isinstance(value, list):
        raise CatalogParseError(f"{path} must be a list")
    return value


def _integer(value: Any, path: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise CatalogParseError(f"{path} must be an integer")
    return value


def _string(value: Any, path: str) -> str:
    if not isinstance(value, str) or not value:
        raise CatalogParseError(f"{path} must be a non-empty string")
    return value


def _keys(
    obj: dict[str, Any],
    *,
    allowed: set[str],
    required: set[str],
    path: str,
) -> None:
    unknown = set(obj) - allowed
    if unknown:
        raise CatalogParseError(
            f"{path} has unknown field(s): {', '.join(sorted(unknown))}"
        )

    missing = required - set(obj)
    if missing:
        raise CatalogParseError(
            f"{path} is missing field(s): {', '.join(sorted(missing))}"
        )


def _enum(enum_type: type, value: Any, path: str):
    text = _string(value, path)
    try:
        return enum_type(text)
    except ValueError as exc:
        raise CatalogParseError(
            f"{path} has unsupported value: {text}"
        ) from exc


def _enum_list(
    enum_type: type,
    value: Any,
    path: str,
    *,
    allow_empty: bool,
) -> tuple:
    items = _list(value, path)
    if not allow_empty and not items:
        raise CatalogParseError(f"{path} must not be empty")

    parsed = tuple(
        _enum(enum_type, item, f"{path}[{index}]")
        for index, item in enumerate(items)
    )
    if len(set(parsed)) != len(parsed):
        raise CatalogParseError(f"{path} must not contain duplicates")
    return parsed


def parse_value(value: Any, path: str = "value"):
    if isinstance(value, bool):
        raise CatalogParseError(f"{path} must be an integer or Value object")
    if isinstance(value, int):
        return value

    obj = _object(value, path)
    value_type = _string(obj.get("type"), f"{path}.type")

    if value_type == "RawPowerValue":
        _keys(
            obj,
            allowed={"type", "aggregation", "filter"},
            required={"type", "aggregation", "filter"},
            path=path,
        )
        return RawPowerValue(
            aggregation=_enum(
                Aggregation,
                obj["aggregation"],
                f"{path}.aggregation",
            ),
            filter=parse_filter(obj["filter"], f"{path}.filter"),
        )

    if value_type == "ScaledValue":
        _keys(
            obj,
            allowed={"type", "factor", "value"},
            required={"type", "factor", "value"},
            path=path,
        )
        return ScaledValue(
            factor=_integer(obj["factor"], f"{path}.factor"),
            value=parse_value(obj["value"], f"{path}.value"),
        )

    raise CatalogParseError(f"{path}.type has unsupported value: {value_type}")


def parse_filter(value: Any, path: str = "filter") -> Filter:
    obj = _object(value, path)
    _keys(
        obj,
        allowed={
            "zone",
            "scope",
            "subject",
            "roles",
            "role_frequency",
            "raw_power",
            "raw_power_parity",
            "skill_types",
            "skill_count",
            "status",
            "exception",
        },
        required={"zone", "scope"},
        path=path,
    )

    zone = _enum(Zone, obj["zone"], f"{path}.zone")
    scope = _enum(PlayerScope, obj["scope"], f"{path}.scope")
    subject = (
        _enum(Subject, obj["subject"], f"{path}.subject")
        if "subject" in obj
        else Subject.ANY
    )

    roles = (
        _enum_list(
            Role,
            obj["roles"],
            f"{path}.roles",
            allow_empty=False,
        )
        if "roles" in obj
        else None
    )

    role_frequency = None
    if "role_frequency" in obj:
        criterion = _object(
            obj["role_frequency"],
            f"{path}.role_frequency",
        )
        _keys(
            criterion,
            allowed={"filter", "minimum_frequency"},
            required={"filter", "minimum_frequency"},
            path=f"{path}.role_frequency",
        )
        minimum_frequency = _integer(
            criterion["minimum_frequency"],
            f"{path}.role_frequency.minimum_frequency",
        )
        if minimum_frequency < 1:
            raise CatalogParseError(
                f"{path}.role_frequency.minimum_frequency must be at least 1"
            )
        role_frequency = RoleFrequencyCriterion(
            filter=parse_filter(
                criterion["filter"],
                f"{path}.role_frequency.filter",
            ),
            minimum_frequency=minimum_frequency,
        )

    raw_power = None
    if "raw_power" in obj:
        criterion = _object(obj["raw_power"], f"{path}.raw_power")
        _keys(
            criterion,
            allowed={"comparison", "value"},
            required={"comparison", "value"},
            path=f"{path}.raw_power",
        )
        raw_power = RawPowerCriterion(
            comparison=_enum(
                Comparison,
                criterion["comparison"],
                f"{path}.raw_power.comparison",
            ),
            value=parse_value(
                criterion["value"],
                f"{path}.raw_power.value",
            ),
        )

    raw_power_parity = (
        _enum(
            PowerParity,
            obj["raw_power_parity"],
            f"{path}.raw_power_parity",
        )
        if "raw_power_parity" in obj
        else None
    )

    skill_types = (
        _enum_list(
            SkillType,
            obj["skill_types"],
            f"{path}.skill_types",
            allow_empty=False,
        )
        if "skill_types" in obj
        else None
    )

    skill_count = None
    if "skill_count" in obj:
        criterion = _object(obj["skill_count"], f"{path}.skill_count")
        _keys(criterion, allowed={"comparison", "value"},
              required={"comparison", "value"}, path=f"{path}.skill_count")
        count_value = _integer(criterion["value"], f"{path}.skill_count.value")
        if count_value < 0:
            raise CatalogParseError(f"{path}.skill_count.value must be nonnegative")
        skill_count = SkillCountCriterion(
            comparison=_enum(Comparison, criterion["comparison"], f"{path}.skill_count.comparison"),
            value=count_value,
        )

    status = (
        _enum(Status, obj["status"], f"{path}.status")
        if "status" in obj
        else None
    )

    exception = (
        parse_filter(obj["exception"], f"{path}.exception")
        if "exception" in obj
        else None
    )

    return Filter(
        zone=zone,
        scope=scope,
        subject=subject,
        roles=roles,
        role_frequency=role_frequency,
        raw_power=raw_power,
        raw_power_parity=raw_power_parity,
        skill_types=skill_types,
        status=status,
        exception=exception,
        skill_count=skill_count,
    )

def parse_card_count(value: Any, path: str = "count") -> CardCount:
    obj = _object(value, path)
    _keys(
        obj,
        allowed={"type", "filter"},
        required={"type", "filter"},
        path=path,
    )
    if _string(obj["type"], f"{path}.type") != "CardCount":
        raise CatalogParseError(f"{path}.type must be CardCount")
    return CardCount(filter=parse_filter(obj["filter"], f"{path}.filter"))


def parse_skill_count(value: Any, path: str = "count") -> SkillCount:
    obj = _object(value, path)
    _keys(
        obj,
        allowed={"type", "filter", "skill_types"},
        required={"type", "filter"},
        path=path,
    )
    if _string(obj["type"], f"{path}.type") != "SkillCount":
        raise CatalogParseError(f"{path}.type must be SkillCount")
    skill_types = (
        _enum_list(
            SkillType,
            obj["skill_types"],
            f"{path}.skill_types",
            allow_empty=False,
        )
        if "skill_types" in obj
        else None
    )
    return SkillCount(
        filter=parse_filter(obj["filter"], f"{path}.filter"),
        skill_types=skill_types,
    )


def parse_role_count(value: Any, path: str = "count") -> RoleCount:
    obj = _object(value, path)
    _keys(
        obj,
        allowed={"type", "filter", "minimum_frequency"},
        required={"type", "filter", "minimum_frequency"},
        path=path,
    )
    if _string(obj["type"], f"{path}.type") != "RoleCount":
        raise CatalogParseError(f"{path}.type must be RoleCount")
    minimum_frequency = _integer(
        obj["minimum_frequency"],
        f"{path}.minimum_frequency",
    )
    if minimum_frequency < 1:
        raise CatalogParseError(
            f"{path}.minimum_frequency must be at least 1"
        )
    return RoleCount(
        filter=parse_filter(obj["filter"], f"{path}.filter"),
        minimum_frequency=minimum_frequency,
    )


def parse_count(value: Any, path: str = "count"):
    obj = _object(value, path)
    count_type = _string(obj.get("type"), f"{path}.type")
    if count_type == "CardCount":
        return parse_card_count(obj, path)
    if count_type == "SkillCount":
        return parse_skill_count(obj, path)
    if count_type == "RoleCount":
        return parse_role_count(obj, path)
    raise CatalogParseError(f"{path}.type has unsupported value: {count_type}")


def parse_numeric_expression(value: Any, path: str = "expression"):
    if isinstance(value, bool):
        raise CatalogParseError(
            f"{path} must be an integer, Value object, or Count object"
        )
    if isinstance(value, int):
        return value

    obj = _object(value, path)
    expression_type = _string(obj.get("type"), f"{path}.type")
    if expression_type in {"RawPowerValue", "ScaledValue"}:
        return parse_value(obj, path)
    if expression_type == "ActiveLawCount":
        _keys(
            obj,
            allowed={"type"},
            required={"type"},
            path=path,
        )
        return ActiveLawCount()
    if expression_type in {"CardCount", "SkillCount", "RoleCount"}:
        return parse_count(obj, path)
    raise CatalogParseError(
        f"{path}.type has unsupported numeric expression: {expression_type}"
    )


def parse_condition(value: Any, path: str = "condition"):
    obj = _object(value, path)
    condition_type = _string(obj.get("type"), f"{path}.type")

    if condition_type == "ComparisonCondition":
        _keys(
            obj,
            allowed={"type", "left", "comparison", "right"},
            required={"type", "left", "comparison", "right"},
            path=path,
        )
        return ComparisonCondition(
            left=parse_numeric_expression(obj["left"], f"{path}.left"),
            comparison=_enum(
                Comparison,
                obj["comparison"],
                f"{path}.comparison",
            ),
            right=parse_numeric_expression(obj["right"], f"{path}.right"),
        )

    if condition_type in {"AllOf", "AnyOf"}:
        _keys(
            obj,
            allowed={"type", "conditions"},
            required={"type", "conditions"},
            path=path,
        )
        items = _list(obj["conditions"], f"{path}.conditions")
        if not items:
            raise CatalogParseError(f"{path}.conditions must not be empty")
        conditions = tuple(
            parse_condition(item, f"{path}.conditions[{index}]")
            for index, item in enumerate(items)
        )
        return AllOf(conditions) if condition_type == "AllOf" else AnyOf(conditions)

    raise CatalogParseError(
        f"{path}.type has unsupported value: {condition_type}"
    )


def parse_skill(value: Any, path: str = "skill"):
    obj = _object(value, path)
    skill_type = _string(obj.get("type"), f"{path}.type")
    if "text" not in obj:
        raise CatalogParseError(f"{path} missing required field(s): text")
    text = _string(obj["text"], f"{path}.text")



    if skill_type == "Passive":
        _keys(
            obj,
            allowed={"type", "effect", "value", "text"},
            required={"type", "effect", "text"},
            path=path,
        )
        effect = _enum(PassiveEffect, obj["effect"], f"{path}.effect")
        value_payload = (
            _integer(obj["value"], f"{path}.value")
            if "value" in obj
            else None
        )
        if effect in {PassiveEffect.DIRECT_POWER, PassiveEffect.TOTAL_POWER_SET}:
            if value_payload is None:
                raise CatalogParseError(
                    f"{path} {effect.value} requires value"
                )
        elif value_payload is not None:
            raise CatalogParseError(
                f"{path} {effect.value} does not accept value"
            )
        return PassiveSkill(effect=effect, value=value_payload, text=text)

    if skill_type == "Law":
        _keys(
            obj,
            allowed={"type", "effect", "role", "target_skill_type", "value", "text"},
            required={"type", "effect", "text"},
            path=path,
        )
        effect = _enum(LawEffect, obj["effect"], f"{path}.effect")
        role = (
            _enum(Role, obj["role"], f"{path}.role")
            if "role" in obj
            else None
        )
        target_skill_type = (
            _enum(
                SkillType,
                obj["target_skill_type"],
                f"{path}.target_skill_type",
            )
            if "target_skill_type" in obj
            else None
        )
        value_payload = (
            _integer(obj["value"], f"{path}.value")
            if "value" in obj
            else None
        )

        role_effects = {LawEffect.ADD_ROLE}
        skill_type_effects = {LawEffect.REMOVE_SKILL_TYPE}
        value_effects = {
            LawEffect.RAW_POWER_MIN,
            LawEffect.RAW_POWER_MAX,
            LawEffect.RAW_POWER_SET,
            LawEffect.TOTAL_POWER_MIN,
            LawEffect.TOTAL_POWER_MAX,
            LawEffect.POWERUP_VALUE_SET,
        }

        if effect in role_effects:
            if role is None or target_skill_type is not None or value_payload is not None:
                raise CatalogParseError(
                    f"{path} {effect.value} requires only role"
                )
        elif effect in skill_type_effects:
            if (
                target_skill_type
                not in {
                    SkillType.POWERUP,
                    SkillType.SILENCE,
                    SkillType.PROTECT,
                }
                or role is not None
                or value_payload is not None
            ):
                raise CatalogParseError(
                    f"{path} {effect.value} requires one non-special target_skill_type"
                )
        elif effect in value_effects:
            if value_payload is None or role is not None or target_skill_type is not None:
                raise CatalogParseError(
                    f"{path} {effect.value} requires only value"
                )
        elif role is not None or target_skill_type is not None or value_payload is not None:
            raise CatalogParseError(
                f"{path} {effect.value} does not accept payload fields"
            )

        return LawSkill(
            effect=effect,
            role=role,
            target_skill_type=target_skill_type,
            value=value_payload,
            text=text,
        )

    if skill_type == "Copy":
        _keys(
            obj,
            allowed={"type", "source", "skill_types", "text"},
            required={"type", "source", "skill_types", "text"},
            path=path,
        )
        skill_types = _enum_list(
            SkillType,
            obj["skill_types"],
            f"{path}.skill_types",
            allow_empty=False,
        )
        if any(
            copied_type not in {
                SkillType.POWERUP,
                SkillType.SILENCE,
                SkillType.PROTECT,
            }
            for copied_type in skill_types
        ):
            raise CatalogParseError(
                f"{path}.skill_types only supports Powerup, Silence, Protect"
            )
        return CopySkill(
            source=parse_filter(obj["source"], f"{path}.source"),
            skill_types=skill_types,
            text=text,
        )

    if skill_type == "Powerup":
        _keys(
            obj,
            allowed={"type", "value", "count", "condition", "text"},
            required={"type", "value", "text"},
            path=path,
        )
        return PowerupSkill(
            value=parse_value(obj["value"], f"{path}.value"),
            count=(
                parse_count(obj["count"], f"{path}.count")
                if "count" in obj
                else None
            ),
            condition=(
                parse_condition(obj["condition"], f"{path}.condition")
                if "condition" in obj
                else None
            ),
            text=text,
        )

    if skill_type == "Silence":
        _keys(
            obj,
            allowed={"type", "target", "condition", "text"},
            required={"type", "target", "text"},
            path=path,
        )
        return SilenceSkill(
            target=parse_filter(obj["target"], f"{path}.target"),
            condition=(
                parse_condition(obj["condition"], f"{path}.condition")
                if "condition" in obj
                else None
            ),
            text=text,
        )

    if skill_type == "Protect":
        _keys(
            obj,
            allowed={"type", "target", "condition", "text"},
            required={"type", "target", "text"},
            path=path,
        )
        return ProtectSkill(
            target=parse_filter(obj["target"], f"{path}.target"),
            condition=(
                parse_condition(obj["condition"], f"{path}.condition")
                if "condition" in obj
                else None
            ),
            text=text,
        )

    raise CatalogParseError(f"{path}.type has unsupported value: {skill_type}")


def parse_class_definition(
    value: Any,
    path: str = "class",
) -> ClassDefinition:
    obj = _object(value, path)
    _keys(
        obj,
        allowed={"class_name", "class_pool", "raw_power", "roles", "skills"},
        required={"class_name", "class_pool", "raw_power", "roles", "skills"},
        path=path,
    )

    class_name = _string(obj["class_name"], f"{path}.class_name")
    class_pool = _integer(obj["class_pool"], f"{path}.class_pool")
    if class_pool not in _ARENA_POOLS:
        raise CatalogParseError(
            f"{path}.class_pool must be 1 or 2 for Arena Core"
        )

    raw_power = _integer(obj["raw_power"], f"{path}.raw_power")
    roles = _enum_list(
        Role,
        obj["roles"],
        f"{path}.roles",
        allow_empty=True,
    )
    skills_payload = _list(obj["skills"], f"{path}.skills")
    skills = tuple(
        parse_skill(skill, f"{path}.skills[{index}]")
        for index, skill in enumerate(skills_payload)
    )

    return ClassDefinition(
        class_name=class_name,
        class_pool=class_pool,
        raw_power=raw_power,
        roles=roles,
        skills=skills,
    )


def parse_class_catalog(payload: Any) -> tuple[ClassDefinition, ...]:
    obj = _object(payload, "catalog")
    _keys(
        obj,
        allowed={"schema_version", "classes"},
        required={"schema_version", "classes"},
        path="catalog",
    )

    schema_version = _integer(obj["schema_version"], "catalog.schema_version")
    if schema_version != SCHEMA_VERSION:
        raise CatalogParseError(
            f"catalog.schema_version must be {SCHEMA_VERSION}"
        )

    classes_payload = _list(obj["classes"], "catalog.classes")
    classes = tuple(
        parse_class_definition(class_payload, f"catalog.classes[{index}]")
        for index, class_payload in enumerate(classes_payload)
    )

    seen: set[str] = set()
    for class_definition in classes:
        key = class_definition.class_name.casefold()
        if key in seen:
            raise CatalogParseError(
                f"duplicate class_name: {class_definition.class_name}"
            )
        seen.add(key)

    return classes


def load_class_catalog(path: str | Path) -> tuple[ClassDefinition, ...]:
    catalog_path = Path(path)
    try:
        with catalog_path.open("r", encoding="utf-8") as handle:
            payload = json.load(handle)
    except json.JSONDecodeError as exc:
        raise CatalogParseError(
            f"invalid JSON in {catalog_path}: {exc.msg}"
        ) from exc

    return parse_class_catalog(payload)
