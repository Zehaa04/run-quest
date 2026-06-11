import { Battle } from "src/battles/entities/battle.entity";
import { Character } from "src/characters/entities/character.entity";
import { Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Roadmap {
    @PrimaryGeneratedColumn()
    id!: number;

    @OneToOne(() => Character, (character) => character.roadmap, {
        onDelete: 'CASCADE',
    })
    @JoinColumn()
    character!: Character;

    @OneToMany(() => Battle, (battle) => battle.roadmap)
    battles!: Battle[];

    @OneToOne(() => Battle, (battle) => battle.roadmap)
    @JoinColumn()
    current_battle!: Battle;
}
