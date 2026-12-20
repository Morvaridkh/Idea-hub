import {
    ConflictException,
    Injectable,
    InternalServerErrorException,
    Logger,
} from '@nestjs/common';

import { DatabaseService } from '../../database/database.service';

import { UserEntity, SafeUserEntity } from './users.entity';
import type {
    UserRow,
    CreateUserData,
} from './users.type';

@Injectable()
export class UserRepository {
    private readonly logger = new Logger(UserRepository.name);

    // Fields that are safe to return.
    private readonly selectFields = `
        id,
        phone,
        email,
        is_phone_verified,
        is_email_verified,
        created_at,
        updated_at
    `;

    constructor(
        private readonly databaseService: DatabaseService,
    ) {}

    // Convert PostgreSQL row into SafeUserEntity.
    private mapToSafeEntity(row: UserRow): SafeUserEntity {
        return Object.assign(new UserEntity(), {
            id: row.id,
            phone: row.phone,
            email: row.email,
            isPhoneVerified: row.is_phone_verified,
            isEmailVerified: row.is_email_verified,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        });
    }

    // Convert PostgreSQL row into UserEntity.
    // Used when passwordHash is required.
    private mapToEntity(row: UserRow): UserEntity {
        return Object.assign(new UserEntity(), {
            ...this.mapToSafeEntity(row),
            passwordHash: row.password_hash,
        });
    }

    async findById(id: string): Promise<SafeUserEntity | null> {
        this.logger.debug('Finding user by ID');

        try {
            const result = await this.databaseService.query<UserRow>(
                `
                    SELECT ${this.selectFields}
                    FROM users
                    WHERE id = $1
                    LIMIT 1
                `,
                [id],
            );

            const row = result.rows[0];

            return row ? this.mapToSafeEntity(row) : null;
        } catch (error) {
            this.logger.error(
                'Failed to find user by ID',
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Failed to find user',
            );
        }
    }

    async findByPhone(phone: string): Promise<SafeUserEntity | null> {
        this.logger.debug('Finding user by phone');

        try {
            const result = await this.databaseService.query<UserRow>(
                `
                    SELECT ${this.selectFields}
                    FROM users
                    WHERE phone = $1
                    LIMIT 1
                `,
                [phone],
            );

            const row = result.rows[0];

            return row ? this.mapToSafeEntity(row) : null;
        } catch (error) {
            this.logger.error(
                'Failed to find user by phone',
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Failed to find user',
            );
        }
    }

    // Only use when password authentication requires the stored hash.
    async findByPhoneWithPassword(
        phone: string,
    ): Promise<UserEntity | null> {
        this.logger.debug('Finding user for password authentication');

        try {
            const result = await this.databaseService.query<UserRow>(
                `
                    SELECT *
                    FROM users
                    WHERE phone = $1
                    LIMIT 1
                `,
                [phone],
            );

            const row = result.rows[0];

            return row ? this.mapToEntity(row) : null;
        } catch (error) {
            this.logger.error(
                'Failed to find user for password authentication',
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Failed to find user',
            );
        }
    }

    async create(data: CreateUserData): Promise<SafeUserEntity> {
        this.logger.debug('Creating user');

        try {
            const result = await this.databaseService.query<UserRow>(
                `
                    INSERT INTO users (
                        phone,
                        email,
                        password_hash
                    )
                    VALUES ($1, $2, $3)
                    RETURNING ${this.selectFields}
                `,
                [
                    data.phone,
                    data.email ?? null,
                    data.passwordHash ?? null,
                ],
            );

            const row = result.rows[0];

            if (!row) {
                throw new Error('User creation returned no result');
            }

            this.logger.log('User created successfully');

            return this.mapToSafeEntity(row);
        } catch (error) {
            if (
                error instanceof Error &&
                'code' in error &&
                error.code === '23505'
            ) {
                this.logger.warn(
                    'User creation failed: duplicate phone or email',
                );

                throw new ConflictException(
                    'Phone number or email already exists',
                );
            }

            this.logger.error(
                'Failed to create user',
                error instanceof Error ? error.stack : undefined,
            );

            throw new InternalServerErrorException(
                'Failed to create user',
            );
        }
    }
}
