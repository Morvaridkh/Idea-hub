
import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { UserRepository } from './users.repository';

import type { SafeUserEntity } from './users.entity';
import type { CreateUserData } from './users.type';

@Injectable()
export class UsersService {
    constructor(
        private readonly userRepository: UserRepository,
    ) {}

    async findById(id: string): Promise<SafeUserEntity | null> {
        return this.userRepository.findById(id);
    }

    async getUserById(id: string): Promise<SafeUserEntity> {
        const user = await this.userRepository.findById(id);

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async findByPhone(phone: string): Promise<SafeUserEntity | null> {
        return this.userRepository.findByPhone(phone);
    }

    async createUser(data: CreateUserData): Promise<SafeUserEntity> {
        return this.userRepository.create(data);
    }
}
