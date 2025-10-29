import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Category {

    @PrimaryGeneratedColumn()
    public id: number;

    @Column({ type: "varchar", length: 100 })
    public title: string;

    @Column({ type: "varchar", length: 500 })
    public description: string;

    @Column({ type: "varchar", length: 7, nullable: true })
    public color: string;

    constructor(title: string, description: string, color?: string) {
        this.validateTitle(title);
        this.validateDescription(description);

        if (color) {
            this.validateColor(color);
        }

        this.title = title;
        this.description = description;
        this.color = color;
    }

    public update(title: string, description: string, color?: string): void {
        this.validateTitle(title);
        this.validateDescription(description);

        if (color) {
            this.validateColor(color);
        }

        this.title = title;
        this.description = description;
        this.color = color;
    }

    private validateTitle(title: string): void {
        if (title.length < 3) {
            throw new Error("Le titre doit contenir au moins 3 caractères");
        }
        if (title.length > 100) {
            throw new Error("Le titre doit contenir maximum 100 caractères");
        }
    }

    private validateDescription(description: string): void {
        if (description.length < 3) {
            throw new Error("La description doit contenir au moins 3 caractères");
        }
        if (description.length > 500) {
            throw new Error("La description doit contenir maximum 500 caractères");
        }
    }

    private validateColor(color: string): void {
        const hexColorRegex = /^#[0-9A-F]{6}$/i;
        if (!hexColorRegex.test(color)) {
            throw new Error("La couleur doit être au format hexadécimal (#RRGGBB)");
        }
    }
}

