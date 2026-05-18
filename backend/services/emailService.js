const nodemailer = require("nodemailer");

class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        tls: {
          rejectUnauthorized: false,
        },
      });
      console.log("✅ Serviço de email inicializado");
    } else {
      console.warn(
        "⚠️ Email service não configurado. Emails serão logados no console.",
      );
    }
  }

  async sendEmail(to, subject, html, text = null) {
    // Se não houver configuração de email, apenas loga
    if (!this.transporter) {
      console.log("📧 [EMAIL SIMULADO]");
      console.log(`Para: ${to}`);
      console.log(`Assunto: ${subject}`);
      console.log(`Conteúdo: ${html?.substring(0, 200)}...`);
      return { success: true, simulated: true };
    }

    try {
      const mailOptions = {
        from: `"TicketFlow" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ""),
        replyTo: process.env.EMAIL_REPLY_TO || process.env.SMTP_USER,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email enviado para ${to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`❌ Erro ao enviar email para ${to}:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // Templates de email
  getTicketCreatedTemplate(ticket, user, ticketUrl) {
    return {
      subject: `[TicketFlow] Ticket Criado: ${ticket.ticket_number} - ${ticket.title}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .footer { margin-top: 20px; font-size: 12px; color: #666; text-align: center; }
            .info { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Ticket Criado com Sucesso!</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>Seu ticket foi criado e está sendo processado pela nossa equipe de suporte.</p>
              
              <div class="info">
                <h3>Detalhes do Ticket:</h3>
                <p><strong>Número:</strong> ${ticket.ticket_number}</p>
                <p><strong>Título:</strong> ${ticket.title}</p>
                <p><strong>Prioridade:</strong> ${ticket.priority.toUpperCase()}</p>
                <p><strong>Departamento:</strong> ${ticket.department_name || "Não definido"}</p>
                <p><strong>Status:</strong> ${ticket.status}</p>
                <p><strong>Data de Criação:</strong> ${new Date(ticket.created_at).toLocaleString()}</p>
              </div>
              
              <p><strong>Descrição:</strong><br/>${ticket.description}</p>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Visualizar Ticket</a>
              </div>
              
              <p><strong>Próximos passos:</strong></p>
              <ul>
                <li>Um agente será atribuído ao seu ticket em breve</li>
                <li>Você receberá notificações quando houver atualizações</li>
                <li>Acompanhe o andamento pelo link acima</li>
              </ul>
            </div>
            <div class="footer">
              <p>Este é um email automático, por favor não responda.</p>
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getTicketAssignedTemplate(ticket, agent, ticketUrl) {
    return {
      subject: `[TicketFlow] Novo Ticket Atribuído: ${ticket.ticket_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .footer { margin-top: 20px; font-size: 12px; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Novo Ticket Atribuído!</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${agent.name}</strong>,</p>
              <p>Um novo ticket foi atribuído a você.</p>
              
              <div class="info">
                <h3>Detalhes do Ticket:</h3>
                <p><strong>Número:</strong> ${ticket.ticket_number}</p>
                <p><strong>Título:</strong> ${ticket.title}</p>
                <p><strong>Prioridade:</strong> ${ticket.priority.toUpperCase()}</p>
                <p><strong>Solicitante:</strong> ${ticket.created_by_name}</p>
              </div>
              
              <p><strong>Descrição:</strong><br/>${ticket.description}</p>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Atender Ticket</a>
              </div>
              
              <p><strong>Prazo de SLA:</strong></p>
              <ul>
                <li>Resposta: ${ticket.sla_response_deadline ? new Date(ticket.sla_response_deadline).toLocaleString() : "N/A"}</li>
                <li>Resolução: ${ticket.sla_resolution_deadline ? new Date(ticket.sla_resolution_deadline).toLocaleString() : "N/A"}</li>
              </ul>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getTicketUpdatedTemplate(ticket, user, updatedBy, changes, ticketUrl) {
    const changesList = Object.entries(changes)
      .map(
        ([field, change]) =>
          `<li><strong>${field}:</strong> ${change.old} → ${change.new}</li>`,
      )
      .join("");

    return {
      subject: `[TicketFlow] Ticket Atualizado: ${ticket.ticket_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .changes { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Ticket Atualizado</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>O ticket <strong>${ticket.ticket_number}</strong> foi atualizado por <strong>${updatedBy}</strong>.</p>
              
              <div class="changes">
                <h3>Alterações realizadas:</h3>
                <ul>${changesList}</ul>
              </div>
              
              <div class="info">
                <h3>Status atual:</h3>
                <p><strong>Status:</strong> ${ticket.status}</p>
                <p><strong>Prioridade:</strong> ${ticket.priority.toUpperCase()}</p>
              </div>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Ver Ticket</a>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getTicketCommentTemplate(
    ticket,
    comment,
    user,
    ticketUrl,
    isInternal = false,
  ) {
    return {
      subject: `[TicketFlow] Novo Comentário em: ${ticket.ticket_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .comment { background: white; padding: 15px; border-left: 4px solid #dc2626; margin: 15px 0; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Novo Comentário</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${user.name}</strong>,</p>
              <p><strong>${comment.user_name}</strong> adicionou um comentário no ticket <strong>${ticket.ticket_number}</strong>.</p>
              
              <div class="comment">
                <p><strong>Comentário:</strong></p>
                <p>${comment.comment}</p>
                ${comment.is_private ? "<p><em>🔒 Este é um comentário privado</em></p>" : ""}
                ${isInternal ? "<p><em>📝 Nota interna - apenas equipe pode visualizar</em></p>" : ""}
              </div>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Ver Comentário</a>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getTicketResolvedTemplate(ticket, user, ticketUrl) {
    return {
      subject: `[TicketFlow] Ticket Resolvido: ${ticket.ticket_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #10b981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .rating { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Ticket Resolvido! 🎉</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>Seu ticket <strong>${ticket.ticket_number}</strong> foi resolvido!</p>
              
              <div class="info">
                <p><strong>Título:</strong> ${ticket.title}</p>
                <p><strong>Tempo de resolução:</strong> ${this.calculateResolutionTime(ticket.created_at, ticket.resolved_at)}</p>
              </div>
              
              <div class="rating">
                <p><strong>Sua opinião é importante!</strong></p>
                <p>Como você avalia o atendimento recebido?</p>
                <div style="font-size: 24px;">
                  ⭐ ⭐ ⭐ ⭐ ⭐
                </div>
              </div>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Ver Resolução</a>
              </div>
              
              <p>Se o problema não foi totalmente resolvido, você pode reabrir o ticket respondendo este email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getSLAWarningTemplate(ticket, agent, slaType, deadline, ticketUrl) {
    return {
      subject: `⚠️ [TicketFlow] ALERTA SLA - ${ticket.ticket_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .alert { background: #fee2e2; border-left: 4px solid #dc2626; padding: 15px; margin: 15px 0; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>⚠️ Alerta de SLA</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${agent.name}</strong>,</p>
              
              <div class="alert">
                <p><strong>O SLA do ticket ${ticket.ticket_number} está prestes a expirar!</strong></p>
                <p><strong>Tipo:</strong> ${slaType}</p>
                <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
                <p><strong>Ticket:</strong> ${ticket.title}</p>
              </div>
              
              <div style="text-align: center;">
                <a href="${ticketUrl}" class="button">Atender Ticket Urgentemente</a>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  getWelcomeTemplate(user) {
    return {
      subject: `Bem-vindo ao TicketFlow, ${user.name}!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 10px 20px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; margin: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>Bem-vindo ao TicketFlow! 🎉</h2>
            </div>
            <div class="content">
              <p>Olá <strong>${user.name}</strong>,</p>
              <p>Sua conta foi criada com sucesso no TicketFlow - Sistema de Gerenciamento de Tickets.</p>
              
              <h3>O que você pode fazer?</h3>
              <ul>
                <li>📝 Abrir novos tickets de suporte</li>
                <li>📊 Acompanhar o status dos seus tickets</li>
                <li>💬 Interagir com nossa equipe de suporte</li>
                <li>📚 Acessar nossa base de conhecimento</li>
              </ul>
              
              <div style="text-align: center;">
                <a href="${process.env.APP_URL}/dashboard" class="button">Acessar Sistema</a>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} TicketFlow - Sistema de Gerenciamento de Tickets</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };
  }

  calculateResolutionTime(createdAt, resolvedAt) {
    const diff = new Date(resolvedAt) - new Date(createdAt);
    const hours = diff / (1000 * 60 * 60);
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes} minutos`;
    }
    return `${hours.toFixed(1)} horas`;
  }
}

module.exports = new EmailService();
