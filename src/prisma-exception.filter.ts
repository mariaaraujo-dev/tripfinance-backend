import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erro interno no servidor.';

    // Tratamento para o erro P2025: Registo não encontrado (ex: apagar ou atualizar algo que não existe)
    if (exception.code === 'P2025') {
      status = HttpStatus.NOT_FOUND;
      message = 'O registo solicitado não foi encontrado na base de dados.';
    }

    response.status(status).json({
      statusCode: status,
      error: 'Not Found',
      message: message,
    });
  }
}