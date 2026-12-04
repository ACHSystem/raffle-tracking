import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { CurrentUserInterceptor } from './current-user.interceptor.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');

        if (!secret && process.env.NODE_ENV === 'production') {
          throw new Error(
            'JWT_SECRET no está definida. Configúrala antes de iniciar la API en producción.',
          );
        }

        return {
          secret: secret ?? 'medcom-dev-secret-change-me',
          signOptions: { expiresIn: '7d' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, CurrentUserInterceptor],
  exports: [JwtModule, CurrentUserInterceptor],
})
export class AuthModule {}
