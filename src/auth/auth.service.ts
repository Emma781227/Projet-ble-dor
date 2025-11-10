import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(dto: { name: string; email: string; password: string }) {
    const exists = await this.users.findByEmail(dto.email);
    if (exists) throw new ConflictException('Email already used');
    const user = await this.users.create(dto);
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role });
    return { user, accessToken };
  }

  async login(dto: { email: string; password: string }) {
    const user = await this.users.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    // on re-fetch passwordHash pour comparaison
    const full = await (this.users as any).prisma.user.findUnique({ where: { email: dto.email } });
    const ok = await bcrypt.compare(dto.password, full.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const accessToken = await this.jwt.signAsync({ sub: full.id, email: full.email, role: full.role });
    return { user: { id: full.id, name: full.name, email: full.email, role: full.role }, accessToken };
  }
}
