from dataclasses import dataclass

from .rules import Skill
from .vocabulary import Role


@dataclass(frozen=True, slots=True)
class ClassDefinition:
    class_name: str
    class_pool: int
    raw_power: int
    roles: tuple[Role, ...] = ()
    skills: tuple[Skill, ...] = ()

    @property
    def class_id(self) -> str:
        return f"P{self.class_pool} - {self.class_name}"


@dataclass(frozen=True, slots=True)
class CardDefinition:
    card_id: str
    card_name: str
    character_id: str
    class_definition: ClassDefinition
