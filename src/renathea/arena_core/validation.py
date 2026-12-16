from __future__ import annotations

from renathea.core.definitions import ClassDefinition


ARENA_CORE_MAX_CLASS_POOL = 2


def validate_arena_classes(arena: list[list[ClassDefinition]]) -> None:
    """Arena Core only accepts Classes assigned to Pool 1 or Pool 2."""

    for player_index, player_arena in enumerate(arena):
        for class_index, class_definition in enumerate(player_arena):
            if not 1 <= class_definition.class_pool <= ARENA_CORE_MAX_CLASS_POOL:
                raise ValueError(
                    "Arena Core only supports Pool 1-2 Classes: "
                    f"{class_definition.class_id} at "
                    f"({player_index}, {class_index})"
                )
