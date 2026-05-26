import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import { Injectable } from '@nestjs/common';
import { DndService } from 'src/integrations/dnd/dnd.service';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsValidGameAssetConstraint implements ValidatorConstraintInterface {
    constructor(
        private readonly dndService: DndService,
    ) {}

    async validate(value: any, args: ValidationArguments) {
        const [assetType] = args.constraints; // 'race' oder 'class'
        
        if (typeof value !== 'string') return false;

        if (assetType === 'race') {
            const response = await this.dndService.fetchRaces();
            if (!response || !Array.isArray(response.results)) return false;
            const allowedRaces = response.results.flatMap((r: any) => [r.index, r.name]);

            return allowedRaces.includes(value);
        }

        if (assetType === 'class') {
            const response = await this.dndService.fetchClasses();
            if (!response || !Array.isArray(response.results)) return false;
            const allowedClasses = response.results.flatMap((c: any) => [c.index, c.name]);

            return allowedClasses.includes(value);
        }

        return false;
    }

    defaultMessage(args: ValidationArguments) {
        const [assetType] = args.constraints;
        return `${args.property} ist keine gültige ${assetType}.`;
    }
}

export function IsValidGameAsset(assetType: 'race' | 'class', validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [assetType],
            validator: IsValidGameAssetConstraint,
        });
    };
}