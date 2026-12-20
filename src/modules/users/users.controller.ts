
import {
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
} from '@nestjs/common';

import { UsersService } from './users.service';

import type { SafeUserEntity } from './users.entity';

@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
    ) {}

    @Get(':id')
    async getUserById(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<SafeUserEntity> {
        return this.usersService.getUserById(id);
    }

    @Get('phone/:phone')
    async getUserByPhone(
        @Param('phone') phone: string,
    ): Promise<SafeUserEntity | null> {
        return this.usersService.findByPhone(phone);
    }
}
