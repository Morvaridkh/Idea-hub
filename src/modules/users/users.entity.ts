export class UserEntity {
    id!: string;
    phone!: string;
    email!: string | null;

    passwordHash!: string | null;

    isPhoneVerified!: boolean;
    isEmailVerified!: boolean;

    createdAt!: Date;
    updatedAt!: Date;
}

export type SafeUserEntity = Omit<UserEntity, 'passwordHash'>;
