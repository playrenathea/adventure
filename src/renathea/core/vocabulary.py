from enum import StrEnum


class Role(StrEnum):
    TANK = "Tank"
    MELEE = "Melee"
    AGILITY = "Agility"
    RANGED = "Ranged"
    MAGIC = "Magic"
    SUPPORT = "Support"


class Status(StrEnum):
    NONE = "None"
    PROTECTED = "Protected"
    SILENCED = "Silenced"


class SkillType(StrEnum):
    POWERUP = "Powerup"
    SILENCE = "Silence"
    PROTECT = "Protect"
    LAW = "Law"
    PASSIVE = "Passive"
    COPY = "Copy"


class Zone(StrEnum):
    ARENA = "Arena"
