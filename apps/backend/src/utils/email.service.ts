import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;
  private readonly platformName = 'Vision AI Platform';
  private readonly loginUrl: string;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get<string>('SMTP_HOST'),
      port: config.get<number>('SMTP_PORT'),
      secure: false,
      auth: {
        user: config.get<string>('SMTP_USER'),
        pass: config.get<string>('SMTP_PASSWORD'),
      },
    });
    this.loginUrl = config.get<string>('FRONTEND_URL') ?? 'http://localhost:5176';
  }

  /**
   * Send temporary credentials to any newly created user.
   * Used for org_admin, org_viewer, branch_admin, branch_viewer, platform admin/viewer.
   */
  async sendCredentials(opts: {
    to: string;
    name: string;
    tempPassword: string;
    roleLabel: string;       // e.g. "Branch Admin"
    scopeLabel?: string;     // e.g. "Acme Retail – Banjara Hills branch"
    loginUrl?: string;       // overrides default
  }): Promise<{ ok: boolean; error?: string }> {
    const loginUrl = opts.loginUrl ?? this.loginUrl;
    try {
      await this.transporter.sendMail({
        from: `"${this.platformName}" <${this.config.get('SMTP_FROM')}>`,
        to: opts.to,
        subject: `Your ${this.platformName} ${opts.roleLabel} account`,
        html: `
          <div style="font-family: -apple-system, system-ui, sans-serif; max-width: 520px; margin: auto; padding: 24px; color: #0F172A;">
            <h2 style="margin: 0 0 8px; font-size: 18px;">Welcome to ${this.platformName}</h2>
            <p style="color: #475569; margin: 0 0 16px;">Hi ${opts.name},</p>
            <p style="margin: 0 0 16px;">
              Your <strong>${opts.roleLabel}</strong> account${opts.scopeLabel ? ` for <strong>${opts.scopeLabel}</strong>` : ''} has been created.
            </p>
            <div style="background: #F1F5F9; border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px; margin: 16px 0;">
              <table style="width: 100%; font-size: 14px;">
                <tr>
                  <td style="color: #64748B; padding: 4px 0;">Email</td>
                  <td style="text-align: right; font-weight: 500;">${opts.to}</td>
                </tr>
                <tr>
                  <td style="color: #64748B; padding: 4px 0;">Temporary password</td>
                  <td style="text-align: right;"><code style="background: #fff; padding: 2px 6px; border-radius: 4px; border: 1px solid #E2E8F0;">${opts.tempPassword}</code></td>
                </tr>
              </table>
            </div>
            <p style="margin: 16px 0;">
              <a href="${loginUrl}" style="display: inline-block; background: #6366F1; color: #fff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600;">Sign in</a>
            </p>
            <p style="color: #64748B; font-size: 13px; margin-top: 16px;">
              For security, you will be required to change your password on first login.
            </p>
          </div>
        `,
      });
      this.logger.log(`Sent credentials to ${opts.to} (${opts.roleLabel})`);
      return { ok: true };
    } catch (err: any) {
      this.logger.error(`Failed to send email to ${opts.to}: ${err.message}`);
      return { ok: false, error: err.message };
    }
  }

  /** Backwards-compat alias used by the platform→org_admin flow. */
  async sendOrgAdminCredentials(opts: {
    to: string;
    name: string;
    orgName: string;
    tempPassword: string;
  }) {
    return this.sendCredentials({
      to: opts.to,
      name: opts.name,
      tempPassword: opts.tempPassword,
      roleLabel: 'Org Admin',
      scopeLabel: opts.orgName,
    });
  }
}
