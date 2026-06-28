import { AuditLogRepository } from './audit.repository.js';
import { Request } from 'express';

const auditRepository = new AuditLogRepository();

export class AuditService {
  static async logAction(
    userId: string,
    action: string,
    details: string,
    req: Request
  ): Promise<void> {
    try {
      await auditRepository.create({
        user: userId as any,
        action,
        details,
        requestId: req.requestId || 'unknown',
        ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
        userAgent: (req.headers['user-agent'] as string) || 'unknown',
      });
    } catch (error) {
      // Don't crash the core business transaction if audit logging fails
      // Instead, report the failure to console/logger
      console.error(`[Audit Log Failed] Action: ${action} for User: ${userId}. Error:`, error);
    }
  }
}

export default AuditService;
