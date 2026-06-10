import { ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import config from './infraestructure/config/configuration';
import { swaggerConfig } from './infraestructure/config/swagger.config';
import { AllExceptionsFilter } from './infraestructure/exception-filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const { httpAdapter } = app.get(HttpAdapterHost);
  const { port, nodeEnv } = config();

  app.setGlobalPrefix('api');

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      disableErrorMessages: nodeEnv === 'PROD', // true in production
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  await app.listen(port).then(() => {
    console.log(`Application is running on port ${port}`);
  });
}
bootstrap();
