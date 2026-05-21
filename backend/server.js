require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Configuração de upload de arquivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "./uploads";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// Pool de conexão MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ==================== SERVIÇO DE EMAIL ====================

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
                        .info { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header"><h2>Ticket Criado com Sucesso!</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p>Seu ticket foi criado e está sendo processado pela nossa equipe de suporte.</p>
                            <div class="info">
                                <h3>Detalhes do Ticket:</h3>
                                <p><strong>Número:</strong> ${ticket.ticket_number}</p>
                                <p><strong>Título:</strong> ${ticket.title}</p>
                                <p><strong>Prioridade:</strong> ${ticket.priority?.toUpperCase() || "Média"}</p>
                                <p><strong>Departamento:</strong> ${ticket.department_name || "Não definido"}</p>
                                <p><strong>Status:</strong> ${ticket.status}</p>
                            </div>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Visualizar Ticket</a>
                            </div>
                        </div>
                        <div class="footer"><p>© ${new Date().getFullYear()} TicketFlow</p></div>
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
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header"><h2>Novo Ticket Atribuído!</h2></div>
                        <div class="content">
                            <p>Olá <strong>${agent.name}</strong>,</p>
                            <p>Um novo ticket foi atribuído a você.</p>
                            <p><strong>Ticket:</strong> ${ticket.ticket_number}</p>
                            <p><strong>Título:</strong> ${ticket.title}</p>
                            <p><strong>Prioridade:</strong> ${ticket.priority?.toUpperCase()}</p>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Atender Ticket</a>
                            </div>
                        </div>
                        <div class="footer"><p>© ${new Date().getFullYear()} TicketFlow</p></div>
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
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header"><h2>Ticket Atualizado</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p>O ticket <strong>${ticket.ticket_number}</strong> foi atualizado por <strong>${updatedBy}</strong>.</p>
                            <ul>${changesList}</ul>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Ver Ticket</a>
                            </div>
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
                        <div class="header"><h2>Novo Comentário</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p><strong>${comment.user_name}</strong> adicionou um comentário no ticket <strong>${ticket.ticket_number}</strong>.</p>
                            <div class="comment"><p><strong>Comentário:</strong></p><p>${comment.comment}</p></div>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Ver Comentário</a>
                            </div>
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
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header"><h2>Ticket Resolvido! 🎉</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p>Seu ticket <strong>${ticket.ticket_number}</strong> foi resolvido!</p>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Ver Resolução</a>
                            </div>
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
                        <div class="header"><h2>⚠️ Alerta de SLA</h2></div>
                        <div class="content">
                            <p>Olá <strong>${agent.name}</strong>,</p>
                            <div class="alert">
                                <p><strong>O SLA do ticket ${ticket.ticket_number} está prestes a expirar!</strong></p>
                                <p><strong>Tipo:</strong> ${slaType}</p>
                                <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleString()}</p>
                            </div>
                            <div style="text-align: center;">
                                <a href="${ticketUrl}" class="button">Atender Ticket Urgentemente</a>
                            </div>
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
                        <div class="header"><h2>Bem-vindo ao TicketFlow! 🎉</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p>Sua conta foi criada com sucesso no TicketFlow.</p>
                            <div style="text-align: center;">
                                <a href="${process.env.APP_URL}/dashboard" class="button">Acessar Sistema</a>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
            `,
    };
  }
}

const emailService = new EmailService();

// ==================== FUNÇÕES AUXILIARES ====================

async function generateTicketNumber() {
  const [rows] = await pool.query(
    "SELECT COUNT(*) as count FROM tickets WHERE DATE(created_at) = CURDATE()",
  );
  const count = rows[0].count + 1;
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `TKT-${year}${month}${day}-${String(count).padStart(4, "0")}`;
}

async function findFreeAgent(departmentId) {
  const [agents] = await pool.query(
    `SELECT u.id, u.name, COUNT(t.id) as ticket_count 
         FROM users u
         JOIN user_departments ud ON u.id = ud.user_id
         LEFT JOIN tickets t ON t.assigned_to = u.id AND t.status IN ('open', 'in_progress')
         WHERE ud.department_id = ? AND u.role = 'agent' AND u.status = 'active'
         GROUP BY u.id
         ORDER BY ticket_count ASC
         LIMIT 1`,
    [departmentId],
  );
  return agents[0] || null;
}

function calculateSLADeadlines(priority) {
  const slaMap = {
    low: { response: 24, resolution: 48 },
    medium: { response: 8, resolution: 24 },
    high: { response: 4, resolution: 8 },
    urgent: { response: 1, resolution: 4 },
  };
  const sla = slaMap[priority] || slaMap.medium;
  const now = new Date();
  const responseDeadline = new Date(
    now.getTime() + sla.response * 60 * 60 * 1000,
  );
  const resolutionDeadline = new Date(
    now.getTime() + sla.resolution * 60 * 60 * 1000,
  );
  return { responseDeadline, resolutionDeadline };
}

async function sendTicketNotifications(ticketId, action, data = {}) {
  try {
    const [tickets] = await pool.query(
      `SELECT t.*, 
                    u.name as created_by_name, 
                    u.email as created_by_email,
                    a.name as assigned_to_name,
                    a.email as assigned_to_email,
                    d.name as department_name
             FROM tickets t
             LEFT JOIN users u ON t.created_by = u.id
             LEFT JOIN users a ON t.assigned_to = a.id
             LEFT JOIN departments d ON t.department_id = d.id
             WHERE t.id = ?`,
      [ticketId],
    );

    const ticket = tickets[0];
    if (!ticket) return;

    const ticketUrl = `${process.env.APP_URL || "http://localhost:3000"}/tickets/${ticketId}`;

    switch (action) {
      case "created":
        if (ticket.created_by_email) {
          const template = emailService.getTicketCreatedTemplate(
            ticket,
            { name: ticket.created_by_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        if (ticket.assigned_to_email) {
          const template = emailService.getTicketAssignedTemplate(
            ticket,
            { name: ticket.assigned_to_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.assigned_to_email,
            template.subject,
            template.html,
          );
        }
        break;
      case "assigned":
        if (ticket.assigned_to_email) {
          const template = emailService.getTicketAssignedTemplate(
            ticket,
            { name: ticket.assigned_to_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.assigned_to_email,
            template.subject,
            template.html,
          );
        }
        if (ticket.created_by_email) {
          const changes = {
            assigned_to: { old: "Não atribuído", new: ticket.assigned_to_name },
          };
          const template = emailService.getTicketUpdatedTemplate(
            ticket,
            { name: ticket.created_by_name },
            data.updatedBy || "Sistema",
            changes,
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        break;
      case "status_changed":
        if (
          ticket.created_by_email &&
          data.updatedBy !== ticket.created_by_name
        ) {
          const changes = {
            status: { old: data.oldStatus, new: ticket.status },
          };
          const template = emailService.getTicketUpdatedTemplate(
            ticket,
            { name: ticket.created_by_name },
            data.updatedBy,
            changes,
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        if (ticket.status === "resolved" && ticket.created_by_email) {
          const template = emailService.getTicketResolvedTemplate(
            ticket,
            { name: ticket.created_by_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        break;
      case "priority_changed":
        if (ticket.created_by_email) {
          const changes = {
            priority: { old: data.oldPriority, new: ticket.priority },
          };
          const template = emailService.getTicketUpdatedTemplate(
            ticket,
            { name: ticket.created_by_name },
            data.updatedBy,
            changes,
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        break;
      case "comment_added":
        if (
          ticket.created_by_email &&
          data.commentUserId !== ticket.created_by
        ) {
          const template = emailService.getTicketCommentTemplate(
            ticket,
            data.comment,
            { name: ticket.created_by_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.created_by_email,
            template.subject,
            template.html,
          );
        }
        if (
          ticket.assigned_to_email &&
          data.commentUserId !== ticket.assigned_to
        ) {
          const template = emailService.getTicketCommentTemplate(
            ticket,
            data.comment,
            { name: ticket.assigned_to_name },
            ticketUrl,
          );
          await emailService.sendEmail(
            ticket.assigned_to_email,
            template.subject,
            template.html,
          );
        }
        break;
    }
  } catch (error) {
    console.error("Erro ao enviar notificações do ticket:", error);
  }
}

async function checkExpiredSLAs() {
  try {
    const [expiredTickets] = await pool.query(
      `SELECT t.*, u.email as agent_email, u.name as agent_name
             FROM tickets t
             JOIN users u ON t.assigned_to = u.id
             WHERE t.status IN ('open', 'in_progress')
               AND (
                   (t.sla_response_deadline < NOW() AND t.first_response_at IS NULL)
                   OR (t.sla_resolution_deadline < NOW() AND t.resolved_at IS NULL)
               )
               AND t.updated_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
      [],
    );

    for (const ticket of expiredTickets) {
      const ticketUrl = `${process.env.APP_URL || "http://localhost:3000"}/tickets/${ticket.id}`;
      const slaType = !ticket.first_response_at ? "Resposta" : "Resolução";
      const deadline = !ticket.first_response_at
        ? ticket.sla_response_deadline
        : ticket.sla_resolution_deadline;

      const template = emailService.getSLAWarningTemplate(
        ticket,
        { name: ticket.agent_name },
        slaType,
        deadline,
        ticketUrl,
      );

      await emailService.sendEmail(
        ticket.agent_email,
        template.subject,
        template.html,
      );

      await pool.query(
        "INSERT INTO system_logs (user_id, action, description) VALUES (?, ?, ?)",
        [
          ticket.assigned_to,
          "sla_breached",
          `SLA de ${slaType} violado no ticket ${ticket.ticket_number}`,
        ],
      );
    }
  } catch (error) {
    console.error("Erro ao verificar SLAs expirados:", error);
  }
}

// Executar verificação de SLA a cada hora
setInterval(checkExpiredSLAs, 60 * 60 * 1000);

// ==================== MIDDLEWARE DE AUTENTICAÇÃO ====================

const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Token não fornecido" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [users] = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = ? AND status = "active"',
      [decoded.userId],
    );

    if (users.length === 0) {
      return res
        .status(401)
        .json({ error: "Usuário não encontrado ou inativo" });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token inválido" });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Acesso negado" });
    }
    next();
  };
};

// ==================== ROTAS DE AUTENTICAÇÃO ====================

app.post(
  "/api/auth/login",
  [body("email").isEmail(), body("password").notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [
        email,
      ]);

      if (users.length === 0) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }

      const user = users[0];
      const validPassword = await bcrypt.compare(password, user.password);

      if (!validPassword) {
        return res.status(401).json({ error: "Credenciais inválidas" });
      }

      if (user.status !== "active") {
        return res.status(401).json({ error: "Usuário inativo" });
      }

      await pool.query("UPDATE users SET last_login = NOW() WHERE id = ?", [
        user.id,
      ]);

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "24h" },
      );

      await pool.query(
        "INSERT INTO system_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)",
        [user.id, "login", "Usuário fez login", req.ip],
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.post("/api/auth/sso", async (req, res) => {
  const { ad_username, ad_password } = req.body;

  if (process.env.SSO_ENABLED !== "true") {
    return res.status(400).json({ error: "SSO não está habilitado" });
  }

  try {
    if (ad_username === "testuser" && ad_password === "testpass") {
      let [users] = await pool.query("SELECT * FROM users WHERE email = ?", [
        `${ad_username}@company.com`,
      ]);

      if (users.length === 0) {
        const hashedPassword = await bcrypt.hash("sso_auto_generated", 10);
        const [result] = await pool.query(
          "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
          [ad_username, `${ad_username}@company.com`, hashedPassword, "user"],
        );

        users = [
          {
            id: result.insertId,
            name: ad_username,
            email: `${ad_username}@company.com`,
            role: "user",
          },
        ];
      }

      const user = users[0];
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "24h" },
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } else {
      res.status(401).json({ error: "Credenciais AD inválidas" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro no SSO" });
  }
});

app.get("/api/auth/me", authenticate, async (req, res) => {
  res.json(req.user);
});

// ==================== ROTAS DE USUÁRIOS ====================

app.post(
  "/api/users",
  authenticate,
  authorize("admin"),
  [
    body("name").notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("role").isIn(["user", "agent", "supervisor", "admin"]),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, password, role } = req.body;

      const hashedPassword = await bcrypt.hash(password, 10);

      const [result] = await pool.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, role],
      );

      const welcomeTemplate = emailService.getWelcomeTemplate({ name, email });
      await emailService.sendEmail(
        email,
        welcomeTemplate.subject,
        welcomeTemplate.html,
      );

      res.status(201).json({
        message: "Usuário criado com sucesso",
        userId: result.insertId,
      });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        res.status(400).json({ error: "Email já cadastrado" });
      } else {
        console.error(error);
        res.status(500).json({ error: "Erro interno do servidor" });
      }
    }
  },
);

// ==================== ROTAS ADMINISTRATIVAS ADICIONAIS ====================

// Obter histórico do usuário
app.get(
  "/api/admin/users/:id/history",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Tickets criados pelo usuário
      const [createdTickets] = await pool.query(
        `SELECT t.ticket_number, t.title, t.status, t.priority, t.created_at,
                    d.name as department_name
             FROM tickets t
             LEFT JOIN departments d ON t.department_id = d.id
             WHERE t.created_by = ?
             ORDER BY t.created_at DESC
             LIMIT 50`,
        [id],
      );

      // Tickets atendidos (se for agente)
      const [assignedTickets] = await pool.query(
        `SELECT t.ticket_number, t.title, t.status, t.priority, t.created_at, t.resolved_at,
                    d.name as department_name, c.name as created_by_name
             FROM tickets t
             LEFT JOIN departments d ON t.department_id = d.id
             LEFT JOIN users c ON t.created_by = c.id
             WHERE t.assigned_to = ?
             ORDER BY t.created_at DESC
             LIMIT 50`,
        [id],
      );

      // Atividades no sistema
      const [activities] = await pool.query(
        `SELECT action, description, ip_address, created_at
             FROM system_logs
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT 100`,
        [id],
      );

      // Departamentos do usuário
      const [departments] = await pool.query(
        `SELECT d.id, d.name, ud.is_supervisor
             FROM departments d
             JOIN user_departments ud ON d.id = ud.department_id
             WHERE ud.user_id = ?`,
        [id],
      );

      res.json({
        created_tickets: createdTickets,
        assigned_tickets: assignedTickets,
        activities: activities,
        departments: departments,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Resetar senha do usuário (admin)
app.post(
  "/api/admin/users/:id/reset-password",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const newPassword = Math.random().toString(36).slice(-8);

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      await pool.query("UPDATE users SET password = ? WHERE id = ?", [
        hashedPassword,
        id,
      ]);

      // Buscar email do usuário
      const [users] = await pool.query(
        "SELECT name, email FROM users WHERE id = ?",
        [id],
      );
      const user = users[0];

      // Enviar email com nova senha
      const resetTemplate = {
        subject: "[TicketFlow] Sua senha foi redefinida",
        html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f8fafc; padding: 20px; border-radius: 0 0 8px 8px; }
                        .password { background: white; padding: 15px; border: 1px solid #e2e8f0; border-radius: 5px; text-align: center; font-size: 20px; font-weight: bold; margin: 15px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header"><h2>Senha Redefinida</h2></div>
                        <div class="content">
                            <p>Olá <strong>${user.name}</strong>,</p>
                            <p>Sua senha foi redefinida pelo administrador.</p>
                            <div class="password">${newPassword}</div>
                            <p>Recomendamos que você altere esta senha após o primeiro acesso.</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
      };

      await emailService.sendEmail(
        user.email,
        resetTemplate.subject,
        resetTemplate.html,
      );

      res.json({ message: "Senha redefinida com sucesso", newPassword });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Obter membros do departamento
app.get(
  "/api/admin/departments/:id/members",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const [members] = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, ud.is_supervisor,
                    COUNT(t.id) as active_tickets
             FROM users u
             JOIN user_departments ud ON u.id = ud.user_id
             LEFT JOIN tickets t ON t.assigned_to = u.id AND t.status IN ('open', 'in_progress')
             WHERE ud.department_id = ?
             GROUP BY u.id`,
        [id],
      );

      const [availableAgents] = await pool.query(
        `SELECT id, name, email
             FROM users
             WHERE role IN ('agent', 'supervisor') AND status = 'active'
             AND id NOT IN (SELECT user_id FROM user_departments WHERE department_id = ?)`,
        [id],
      );

      res.json({ members, available_agents: availableAgents });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Adicionar membro ao departamento
app.post(
  "/api/admin/departments/:id/members",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { user_id, is_supervisor } = req.body;

      await pool.query(
        "INSERT INTO user_departments (user_id, department_id, is_supervisor) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE is_supervisor = ?",
        [user_id, id, is_supervisor, is_supervisor],
      );

      res.json({ message: "Membro adicionado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Remover membro do departamento
app.delete(
  "/api/admin/departments/:id/members/:userId",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id, userId } = req.params;

      await pool.query(
        "DELETE FROM user_departments WHERE department_id = ? AND user_id = ?",
        [id, userId],
      );

      res.json({ message: "Membro removido com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Atualizar horário comercial do departamento
app.put(
  "/api/admin/departments/:id/business-hours",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { business_hours } = req.body;

      await pool.query(
        "UPDATE departments SET business_hours = ? WHERE id = ?",
        [JSON.stringify(business_hours), id],
      );

      res.json({ message: "Horário comercial atualizado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Obter métricas do departamento
app.get(
  "/api/admin/departments/:id/metrics",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const [metrics] = await pool.query(
        `SELECT 
                COUNT(*) as total_tickets,
                SUM(CASE WHEN status IN ('open', 'in_progress') THEN 1 ELSE 0 END) as open_tickets,
                SUM(CASE WHEN status = 'resolved' AND DATE(resolved_at) >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as resolved_last_30days,
                AVG(CASE WHEN status IN ('resolved', 'closed') THEN TIMESTAMPDIFF(HOUR, created_at, resolved_at) END) as avg_resolution_hours,
                SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent_tickets,
                SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_tickets
             FROM tickets
             WHERE department_id = ?`,
        [id],
      );

      const [slaCompliance] = await pool.query(
        `SELECT 
                priority,
                COUNT(*) as total,
                SUM(CASE WHEN resolved_at <= sla_resolution_deadline THEN 1 ELSE 0 END) as met
             FROM tickets
             WHERE department_id = ? AND status IN ('resolved', 'closed')
             GROUP BY priority`,
        [id],
      );

      res.json({
        metrics: metrics[0],
        sla_compliance: slaCompliance,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// Obter dashboard admin
app.get(
  "/api/admin/dashboard",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      // Métricas globais
      const [globalMetrics] = await pool.query(
        `SELECT 
                (SELECT COUNT(*) FROM users) as total_users,
                (SELECT COUNT(*) FROM users WHERE role = 'agent') as total_agents,
                (SELECT COUNT(*) FROM users WHERE role = 'supervisor') as total_supervisors,
                (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins,
                (SELECT COUNT(*) FROM departments) as total_departments,
                (SELECT COUNT(*) FROM tickets) as total_tickets,
                (SELECT COUNT(*) FROM tickets WHERE status IN ('open', 'in_progress')) as open_tickets,
                (SELECT COUNT(*) FROM tickets WHERE status = 'resolved' AND DATE(resolved_at) = CURDATE()) as resolved_today,
                (SELECT COUNT(*) FROM tickets WHERE DATE(created_at) = CURDATE()) as created_today,
                (SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) FROM tickets WHERE status IN ('resolved', 'closed')) as avg_resolution_hours
            FROM DUAL`,
      );

      // Tickets por departamento
      const [ticketsByDepartment] = await pool.query(
        `SELECT d.name, COUNT(t.id) as count
             FROM departments d
             LEFT JOIN tickets t ON d.id = t.department_id
             GROUP BY d.id
             ORDER BY count DESC
             LIMIT 10`,
      );

      // Tickets por prioridade
      const [ticketsByPriority] = await pool.query(
        `SELECT priority, COUNT(*) as count
             FROM tickets
             GROUP BY priority`,
      );

      // Tickets por status
      const [ticketsByStatus] = await pool.query(
        `SELECT status, COUNT(*) as count
             FROM tickets
             GROUP BY status`,
      );

      // Atividade recente
      const [recentActivity] = await pool.query(
        `SELECT l.action, l.description, l.created_at, u.name as user_name
             FROM system_logs l
             LEFT JOIN users u ON l.user_id = u.id
             ORDER BY l.created_at DESC
             LIMIT 20`,
      );

      // Top agentes
      const [topAgents] = await pool.query(
        `SELECT u.id, u.name, COUNT(t.id) as resolved_count,
                    AVG(TIMESTAMPDIFF(HOUR, t.created_at, t.resolved_at)) as avg_hours
             FROM users u
             JOIN tickets t ON u.id = t.assigned_to
             WHERE t.status = 'resolved' AND t.resolved_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             GROUP BY u.id
             ORDER BY resolved_count DESC
             LIMIT 5`,
      );

      // SLA compliance geral
      const [slaCompliance] = await pool.query(
        `SELECT 
                priority,
                COUNT(*) as total,
                SUM(CASE WHEN resolved_at <= sla_resolution_deadline THEN 1 ELSE 0 END) as met
             FROM tickets
             WHERE status IN ('resolved', 'closed')
             GROUP BY priority`,
      );

      res.json({
        global_metrics: globalMetrics[0],
        tickets_by_department: ticketsByDepartment,
        tickets_by_priority: ticketsByPriority,
        tickets_by_status: ticketsByStatus,
        recent_activity: recentActivity,
        top_agents: topAgents,
        sla_compliance: slaCompliance,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.get("/api/users", authenticate, authorize("admin"), async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, name, email, role, status, created_at, last_login FROM users",
    );
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.put(
  "/api/users/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, role, status } = req.body;

      await pool.query(
        "UPDATE users SET name = ?, email = ?, role = ?, status = ? WHERE id = ?",
        [name, email, role, status, id],
      );

      res.json({ message: "Usuário atualizado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.delete(
  "/api/users/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query("DELETE FROM users WHERE id = ?", [id]);
      res.json({ message: "Usuário excluído com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE DEPARTAMENTOS ====================

app.post(
  "/api/departments",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { name, description } = req.body;

      const [result] = await pool.query(
        "INSERT INTO departments (name, description) VALUES (?, ?)",
        [name, description],
      );

      res.status(201).json({
        message: "Departamento criado com sucesso",
        departmentId: result.insertId,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.get("/api/departments", authenticate, async (req, res) => {
  try {
    const [departments] = await pool.query("SELECT * FROM departments");
    res.json(departments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.put(
  "/api/departments/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      await pool.query(
        "UPDATE departments SET name = ?, description = ? WHERE id = ?",
        [name, description, id],
      );

      res.json({ message: "Departamento atualizado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.delete(
  "/api/departments/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query("DELETE FROM departments WHERE id = ?", [id]);
      res.json({ message: "Departamento excluído com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.post(
  "/api/departments/assign",
  authenticate,
  authorize("admin", "supervisor"),
  async (req, res) => {
    try {
      const { user_id, department_id, is_supervisor } = req.body;

      await pool.query(
        "INSERT INTO user_departments (user_id, department_id, is_supervisor) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE is_supervisor = ?",
        [user_id, department_id, is_supervisor, is_supervisor],
      );

      res.json({ message: "Usuário associado ao departamento com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE TICKETS ====================

app.post(
  "/api/tickets",
  authenticate,
  [
    body("title").notEmpty(),
    body("description").notEmpty(),
    body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
    body("department_id").optional().isInt(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const {
        title,
        description,
        priority = "medium",
        department_id,
      } = req.body;
      const ticketNumber = await generateTicketNumber();

      let assignedTo = null;
      let finalDepartmentId = department_id;

      if (!finalDepartmentId) {
        const [depts] = await pool.query("SELECT id FROM departments LIMIT 1");
        finalDepartmentId = depts[0]?.id;
      }

      const freeAgent = await findFreeAgent(finalDepartmentId);
      if (freeAgent) {
        assignedTo = freeAgent.id;
      }

      const { responseDeadline, resolutionDeadline } =
        calculateSLADeadlines(priority);

      const [result] = await pool.query(
        `INSERT INTO tickets (ticket_number, title, description, priority, department_id, assigned_to, created_by, 
             sla_response_deadline, sla_resolution_deadline, assigned_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ticketNumber,
          title,
          description,
          priority,
          finalDepartmentId,
          assignedTo,
          req.user.id,
          responseDeadline,
          resolutionDeadline,
          assignedTo ? new Date() : null,
        ],
      );

      await sendTicketNotifications(result.insertId, "created");

      await pool.query(
        "INSERT INTO system_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)",
        [req.user.id, "create_ticket", `Criou ticket ${ticketNumber}`, req.ip],
      );

      res.status(201).json({
        message: "Ticket criado com sucesso",
        ticketId: result.insertId,
        ticketNumber,
        assignedTo,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE TICKETS ====================

app.get("/api/tickets", authenticate, async (req, res) => {
  try {
    const { status, priority, department_id, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Query base para WHERE
    let whereClause = " WHERE 1=1 ";
    const params = [];

    // Filtros por role do usuário
    if (req.user.role === "user") {
      whereClause += " AND t.created_by = ?";
      params.push(req.user.id);
    } else if (req.user.role === "agent" || req.user.role === "supervisor") {
      const [userDepts] = await pool.query(
        "SELECT department_id FROM user_departments WHERE user_id = ?",
        [req.user.id],
      );
      const deptIds = userDepts.map((d) => d.department_id);
      if (deptIds.length > 0) {
        whereClause += " AND t.department_id IN (?)";
        params.push(deptIds);
      } else if (req.user.role === "agent") {
        whereClause += " AND t.assigned_to = ?";
        params.push(req.user.id);
      }
    }

    // Filtros adicionais
    if (status) {
      whereClause += " AND t.status = ?";
      params.push(status);
    }
    if (priority) {
      whereClause += " AND t.priority = ?";
      params.push(priority);
    }
    if (department_id) {
      whereClause += " AND t.department_id = ?";
      params.push(department_id);
    }

    // Query para contar total (CORRIGIDO)
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM tickets t
      ${whereClause}
    `;

    const [countResult] = await pool.query(countQuery, [...params]);
    const total = countResult[0].total;

    // Query para buscar os tickets (CORRIGIDO)
    const dataQuery = `
      SELECT t.*, 
             u.name as assigned_to_name,
             c.name as created_by_name,
             d.name as department_name,
             (SELECT COUNT(*) FROM ticket_comments WHERE ticket_id = t.id) as comment_count
      FROM tickets t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users c ON t.created_by = c.id
      LEFT JOIN departments d ON t.department_id = d.id
      ${whereClause}
      ORDER BY t.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const dataParams = [...params, parseInt(limit), parseInt(offset)];
    const [tickets] = await pool.query(dataQuery, dataParams);

    res.json({
      tickets,
      total: total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Erro na rota /api/tickets:", error);
    console.error("SQL:", error.sql);
    res
      .status(500)
      .json({ error: "Erro interno do servidor", details: error.message });
  }
});

app.get("/api/tickets/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const [tickets] = await pool.query(
      `SELECT t.*, u.name as assigned_to_name, c.name as created_by_name, d.name as department_name
             FROM tickets t
             LEFT JOIN users u ON t.assigned_to = u.id
             LEFT JOIN users c ON t.created_by = c.id
             LEFT JOIN departments d ON t.department_id = d.id
             WHERE t.id = ?`,
      [id],
    );

    if (tickets.length === 0) {
      return res.status(404).json({ error: "Ticket não encontrado" });
    }

    const ticket = tickets[0];

    if (req.user.role === "user" && ticket.created_by !== req.user.id) {
      return res.status(403).json({ error: "Acesso negado" });
    }

    const [comments] = await pool.query(
      `SELECT tc.*, u.name as user_name, u.role as user_role
             FROM ticket_comments tc
             JOIN users u ON tc.user_id = u.id
             WHERE tc.ticket_id = ? AND (tc.is_private = 0 OR tc.user_id = ? OR ? IN ('agent', 'supervisor', 'admin'))
             ORDER BY tc.created_at ASC`,
      [id, req.user.id, req.user.role],
    );

    ticket.comments = comments;

    res.json(ticket);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.put(
  "/api/tickets/:id/assign",
  authenticate,
  authorize("agent", "supervisor", "admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { agent_id } = req.body;

      const [ticket] = await pool.query("SELECT * FROM tickets WHERE id = ?", [
        id,
      ]);
      if (ticket.length === 0) {
        return res.status(404).json({ error: "Ticket não encontrado" });
      }

      await pool.query(
        "UPDATE tickets SET assigned_to = ?, assigned_at = NOW() WHERE id = ?",
        [agent_id, id],
      );

      await sendTicketNotifications(id, "assigned", {
        updatedBy: req.user.name,
      });

      res.json({ message: "Ticket atribuído com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.put("/api/tickets/:id/status", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const [oldTicket] = await pool.query(
      "SELECT status FROM tickets WHERE id = ?",
      [id],
    );
    const oldStatus = oldTicket[0]?.status;

    const updates = { status };
    if (status === "resolved") {
      updates.resolved_at = new Date();
    } else if (status === "closed") {
      updates.closed_at = new Date();
    }

    await pool.query("UPDATE tickets SET ? WHERE id = ?", [updates, id]);

    await sendTicketNotifications(id, "status_changed", {
      oldStatus,
      updatedBy: req.user.name,
    });

    res.json({ message: "Status atualizado com sucesso" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.put(
  "/api/tickets/:id/priority",
  authenticate,
  authorize("agent", "supervisor", "admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { priority } = req.body;

      const [oldTicket] = await pool.query(
        "SELECT priority FROM tickets WHERE id = ?",
        [id],
      );
      const oldPriority = oldTicket[0]?.priority;

      await pool.query("UPDATE tickets SET priority = ? WHERE id = ?", [
        priority,
        id,
      ]);

      const { responseDeadline, resolutionDeadline } =
        calculateSLADeadlines(priority);
      await pool.query(
        "UPDATE tickets SET sla_response_deadline = ?, sla_resolution_deadline = ? WHERE id = ?",
        [responseDeadline, resolutionDeadline, id],
      );

      await sendTicketNotifications(id, "priority_changed", {
        oldPriority,
        updatedBy: req.user.name,
      });

      res.json({ message: "Prioridade atualizada com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.post(
  "/api/tickets/:id/comments",
  authenticate,
  [
    body("comment").notEmpty(),
    body("is_private").optional().isBoolean(),
    body("is_internal_note").optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;
      const {
        comment,
        is_private = false,
        is_internal_note = false,
      } = req.body;

      const [result] = await pool.query(
        "INSERT INTO ticket_comments (ticket_id, user_id, comment, is_private, is_internal_note) VALUES (?, ?, ?, ?, ?)",
        [id, req.user.id, comment, is_private, is_internal_note],
      );

      const [comments] = await pool.query(
        `SELECT tc.*, u.name as user_name, u.email as user_email
             FROM ticket_comments tc
             JOIN users u ON tc.user_id = u.id
             WHERE tc.id = ?`,
        [result.insertId],
      );

      await sendTicketNotifications(id, "comment_added", {
        comment: comments[0],
        commentUserId: req.user.id,
      });

      res.status(201).json({
        message: "Comentário adicionado com sucesso",
        commentId: result.insertId,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.post(
  "/api/tickets/:id/attachments",
  authenticate,
  upload.single("file"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: "Nenhum arquivo enviado" });
      }

      await pool.query(
        "INSERT INTO ticket_attachments (ticket_id, filename, original_filename, file_path, file_size, mime_type, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          id,
          file.filename,
          file.originalname,
          file.path,
          file.size,
          file.mimetype,
          req.user.id,
        ],
      );

      res.json({
        message: "Arquivo anexado com sucesso",
        filename: file.originalname,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE BASE DE CONHECIMENTO ====================

app.post(
  "/api/knowledge",
  authenticate,
  authorize("agent", "supervisor", "admin"),
  async (req, res) => {
    try {
      const { title, content, summary, department_id, category } = req.body;

      const [result] = await pool.query(
        "INSERT INTO knowledge_articles (title, content, summary, department_id, category, created_by, published_at) VALUES (?, ?, ?, ?, ?, ?, NOW())",
        [title, content, summary, department_id, category, req.user.id],
      );

      res.status(201).json({
        message: "Artigo criado com sucesso",
        articleId: result.insertId,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.get("/api/knowledge", authenticate, async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = `
            SELECT ka.*, u.name as author_name, d.name as department_name
            FROM knowledge_articles ka
            LEFT JOIN users u ON ka.created_by = u.id
            LEFT JOIN departments d ON ka.department_id = d.id
            WHERE ka.is_published = 1
        `;
    const params = [];

    if (search) {
      query +=
        " AND (ka.title LIKE ? OR ka.content LIKE ? OR ka.summary LIKE ?)";
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (category && category !== "all") {
      query += " AND ka.category = ?";
      params.push(category);
    }

    query += " ORDER BY ka.created_at DESC";

    const [articles] = await pool.query(query, params);
    res.json(articles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.get("/api/knowledge/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "UPDATE knowledge_articles SET views = views + 1 WHERE id = ?",
      [id],
    );

    const [articles] = await pool.query(
      `SELECT ka.*, u.name as author_name, d.name as department_name
             FROM knowledge_articles ka
             LEFT JOIN users u ON ka.created_by = u.id
             LEFT JOIN departments d ON ka.department_id = d.id
             WHERE ka.id = ?`,
      [id],
    );

    if (articles.length === 0) {
      return res.status(404).json({ error: "Artigo não encontrado" });
    }

    res.json(articles[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

// ==================== ROTAS DE SLA E CONFIGURAÇÕES ====================

app.put(
  "/api/sla/:priority",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { priority } = req.params;
      const { response_hours, resolution_hours } = req.body;

      await pool.query(
        "UPDATE sla_policies SET response_hours = ?, resolution_hours = ? WHERE priority = ?",
        [response_hours, resolution_hours, priority],
      );

      res.json({ message: "Política SLA atualizada com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

app.get("/api/sla", authenticate, authorize("admin"), async (req, res) => {
  try {
    const [slaPolicies] = await pool.query(
      'SELECT * FROM sla_policies ORDER BY FIELD(priority, "urgent", "high", "medium", "low")',
    );
    res.json(slaPolicies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.get("/api/settings", authenticate, authorize("admin"), async (req, res) => {
  try {
    const [settings] = await pool.query(
      "SELECT setting_key, setting_value, setting_type FROM system_settings",
    );
    const settingsObject = {};
    settings.forEach((s) => {
      let value = s.setting_value;
      if (s.setting_type === "boolean") value = value === "true";
      if (s.setting_type === "integer") value = parseInt(value);
      if (s.setting_type === "json") value = JSON.parse(value);
      settingsObject[s.setting_key] = value;
    });
    res.json(settingsObject);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.post(
  "/api/settings",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const settings = req.body;
      for (const [key, value] of Object.entries(settings)) {
        let settingType = "string";
        let settingValue = value;

        if (typeof value === "boolean") {
          settingType = "boolean";
          settingValue = value.toString();
        } else if (typeof value === "number") {
          settingType = "integer";
          settingValue = value.toString();
        } else if (typeof value === "object") {
          settingType = "json";
          settingValue = JSON.stringify(value);
        }

        await pool.query(
          "INSERT INTO system_settings (setting_key, setting_value, setting_type, updated_by) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE setting_value = ?, setting_type = ?, updated_by = ?",
          [
            key,
            settingValue,
            settingType,
            req.user.id,
            settingValue,
            settingType,
            req.user.id,
          ],
        );
      }

      res.json({ message: "Configurações salvas com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE RELATÓRIOS ====================

app.get("/api/reports/dashboard", authenticate, async (req, res) => {
  try {
    let query = "";
    const params = [];

    if (req.user.role === "admin") {
      query = `SELECT 
                        (SELECT COUNT(*) FROM tickets) as total_tickets,
                        (SELECT COUNT(*) FROM tickets WHERE status IN ('open', 'in_progress')) as open_tickets,
                        (SELECT COUNT(*) FROM tickets WHERE status = 'resolved' AND DATE(resolved_at) = CURDATE()) as resolved_today,
                        (SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, COALESCE(resolved_at, NOW()))) FROM tickets WHERE status IN ('resolved', 'closed')) as avg_resolution_hours,
                        (SELECT COUNT(*) FROM users WHERE role = 'user') as total_users,
                        (SELECT COUNT(*) FROM users WHERE role IN ('agent', 'supervisor')) as total_agents`;
    } else if (req.user.role === "agent" || req.user.role === "supervisor") {
      const [userDepts] = await pool.query(
        "SELECT department_id FROM user_departments WHERE user_id = ?",
        [req.user.id],
      );
      const deptIds = userDepts.map((d) => d.department_id);

      if (deptIds.length > 0) {
        query = `SELECT 
                            (SELECT COUNT(*) FROM tickets WHERE department_id IN (?)) as total_tickets,
                            (SELECT COUNT(*) FROM tickets WHERE department_id IN (?) AND status IN ('open', 'in_progress')) as open_tickets,
                            (SELECT COUNT(*) FROM tickets WHERE assigned_to = ? AND status IN ('open', 'in_progress')) as my_tickets,
                            (SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, COALESCE(resolved_at, NOW()))) FROM tickets WHERE department_id IN (?) AND status IN ('resolved', 'closed')) as avg_resolution_hours`;
        params.push(deptIds, deptIds, req.user.id, deptIds);
      }
    } else {
      query = `SELECT 
                        (SELECT COUNT(*) FROM tickets WHERE created_by = ?) as total_tickets,
                        (SELECT COUNT(*) FROM tickets WHERE created_by = ? AND status IN ('open', 'in_progress')) as open_tickets,
                        (SELECT COUNT(*) FROM tickets WHERE created_by = ? AND status = 'resolved') as resolved_tickets`;
      params.push(req.user.id, req.user.id, req.user.id);
    }

    const [stats] = await pool.query(query, params);
    res.json(stats[0] || {});
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

app.get(
  "/api/reports/tickets/export",
  authenticate,
  authorize("admin", "supervisor"),
  async (req, res) => {
    try {
      const [tickets] = await pool.query(
        `SELECT t.ticket_number, t.title, t.status, t.priority, 
                    d.name as department, u.name as assigned_to, c.name as created_by,
                    t.created_at, t.resolved_at, t.closed_at
             FROM tickets t
             LEFT JOIN departments d ON t.department_id = d.id
             LEFT JOIN users u ON t.assigned_to = u.id
             LEFT JOIN users c ON t.created_by = c.id`,
      );

      let csv =
        "Ticket Number,Title,Status,Priority,Department,Assigned To,Created By,Created At,Resolved At,Closed At\n";

      tickets.forEach((ticket) => {
        csv += `"${ticket.ticket_number}","${ticket.title}","${ticket.status}","${ticket.priority}","${ticket.department || ""}","${ticket.assigned_to || ""}","${ticket.created_by}","${ticket.created_at}","${ticket.resolved_at || ""}","${ticket.closed_at || ""}"\n`;
      });

      res.header("Content-Type", "text/csv");
      res.attachment(`tickets_export_${Date.now()}.csv`);
      res.send(csv);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DE GESTÃO DE DEPARTAMENTOS (COMPLETAS) ====================

// Obter todos os usuários disponíveis para alocação
app.get(
  "/api/admin/available-users",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const [users] = await pool.query(
        `SELECT id, name, email, role, status 
             FROM users 
             WHERE role IN ('agent', 'supervisor') AND status = 'active'
             ORDER BY name`,
      );
      res.json(users);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao buscar usuários disponíveis" });
    }
  },
);

// Obter membros do departamento (com detalhes)
app.get(
  "/api/admin/departments/:id/members",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      // Buscar membros atuais
      const [members] = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.status,
                    ud.is_supervisor,
                    COUNT(DISTINCT t.id) as active_tickets,
                    MAX(t.created_at) as last_activity
             FROM users u
             JOIN user_departments ud ON u.id = ud.user_id
             LEFT JOIN tickets t ON t.assigned_to = u.id AND t.status IN ('open', 'in_progress')
             WHERE ud.department_id = ?
             GROUP BY u.id`,
        [id],
      );

      // Buscar agentes disponíveis (não alocados)
      const [availableAgents] = await pool.query(
        `SELECT id, name, email, role
             FROM users
             WHERE role IN ('agent', 'supervisor') 
               AND status = 'active'
               AND id NOT IN (
                   SELECT user_id FROM user_departments WHERE department_id = ?
               )
             ORDER BY name`,
        [id],
      );

      res.json({ members, available_agents: availableAgents });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao buscar membros do departamento" });
    }
  },
);

// Adicionar membro ao departamento
app.post(
  "/api/admin/departments/:id/members",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { user_id, is_supervisor } = req.body;

      // Verificar se já existe
      const [existing] = await pool.query(
        "SELECT * FROM user_departments WHERE user_id = ? AND department_id = ?",
        [user_id, id],
      );

      if (existing.length > 0) {
        // Atualizar status de supervisor
        await pool.query(
          "UPDATE user_departments SET is_supervisor = ? WHERE user_id = ? AND department_id = ?",
          [is_supervisor, user_id, id],
        );
      } else {
        // Adicionar novo membro
        await pool.query(
          "INSERT INTO user_departments (user_id, department_id, is_supervisor) VALUES (?, ?, ?)",
          [user_id, id, is_supervisor],
        );
      }

      // Registrar log
      await pool.query(
        "INSERT INTO system_logs (user_id, action, description) VALUES (?, ?, ?)",
        [
          req.user.id,
          "add_department_member",
          `Adicionou usuário ${user_id} ao departamento ${id} como ${is_supervisor ? "supervisor" : "agente"}`,
        ],
      );

      res.json({ message: "Membro adicionado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao adicionar membro" });
    }
  },
);

// ==================== SERVICE MANAGEMENT API ROUTES ====================

// Get all service types
app.get("/api/services/types", authenticate, async (req, res) => {
  try {
    const [services] = await pool.query(
      "SELECT * FROM service_types WHERE is_active = 1 ORDER BY display_order, name",
    );
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar tipos de serviço" });
  }
});

// Admin: Create/Update/Delete service types
app.post(
  "/api/admin/services/types",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { name, description, icon, color, display_order } = req.body;
      const [result] = await pool.query(
        "INSERT INTO service_types (name, description, icon, color, display_order) VALUES (?, ?, ?, ?, ?)",
        [name, description, icon, color, display_order || 0],
      );
      res
        .status(201)
        .json({ message: "Tipo de serviço criado", id: result.insertId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao criar tipo de serviço" });
    }
  },
);

app.put(
  "/api/admin/services/types/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, icon, color, is_active, display_order } =
        req.body;
      await pool.query(
        "UPDATE service_types SET name = ?, description = ?, icon = ?, color = ?, is_active = ?, display_order = ? WHERE id = ?",
        [name, description, icon, color, is_active, display_order, id],
      );
      res.json({ message: "Tipo de serviço atualizado" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao atualizar tipo de serviço" });
    }
  },
);

app.delete(
  "/api/admin/services/types/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query("DELETE FROM service_types WHERE id = ?", [id]);
      res.json({ message: "Tipo de serviço removido" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao remover tipo de serviço" });
    }
  },
);

// Get services available for a specific department (with subcategories)
app.get(
  "/api/departments/:departmentId/services",
  authenticate,
  async (req, res) => {
    try {
      const { departmentId } = req.params;

      const [services] = await pool.query(
        `SELECT ds.*, st.name, st.description, st.icon, st.color,
              (SELECT COUNT(*) FROM service_subcategories ss WHERE ss.department_service_id = ds.id AND ss.is_active = 1) as subcategories_count
       FROM department_services ds
       JOIN service_types st ON ds.service_type_id = st.id
       WHERE ds.department_id = ? AND ds.is_active = 1 AND st.is_active = 1
       ORDER BY ds.display_order, st.name`,
        [departmentId],
      );

      // Get subcategories for each service
      for (let service of services) {
        const [subcategories] = await pool.query(
          `SELECT * FROM service_subcategories 
         WHERE department_service_id = ? AND is_active = 1 
         ORDER BY display_order, name`,
          [service.id],
        );
        service.subcategories = subcategories;
      }

      res.json(services);
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ error: "Erro ao buscar serviços do departamento" });
    }
  },
);

// Admin: Assign service to department
app.post(
  "/api/admin/departments/:departmentId/services",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { departmentId } = req.params;
      const {
        service_type_id,
        display_order,
        requires_approval,
        estimated_resolution_hours,
      } = req.body;

      const [result] = await pool.query(
        `INSERT INTO department_services (department_id, service_type_id, display_order, requires_approval, estimated_resolution_hours)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_active = 1, display_order = ?, requires_approval = ?, estimated_resolution_hours = ?`,
        [
          departmentId,
          service_type_id,
          display_order || 0,
          requires_approval || false,
          estimated_resolution_hours || 24,
          display_order || 0,
          requires_approval || false,
          estimated_resolution_hours || 24,
        ],
      );

      res.json({
        message: "Serviço associado ao departamento",
        id: result.insertId,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao associar serviço" });
    }
  },
);

// Admin: Remove service from department
app.delete(
  "/api/admin/departments/:departmentId/services/:serviceId",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { departmentId, serviceId } = req.params;
      await pool.query(
        "DELETE FROM department_services WHERE department_id = ? AND service_type_id = ?",
        [departmentId, serviceId],
      );
      res.json({ message: "Serviço removido do departamento" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao remover serviço" });
    }
  },
);

// Admin: Create/Update/Delete subcategories
app.post(
  "/api/admin/department-services/:deptServiceId/subcategories",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { deptServiceId } = req.params;
      const {
        name,
        description,
        display_order,
        requires_attachment,
        requires_priority_override,
        default_priority,
      } = req.body;

      const [result] = await pool.query(
        `INSERT INTO service_subcategories (department_service_id, name, description, display_order, requires_attachment, requires_priority_override, default_priority)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          deptServiceId,
          name,
          description,
          display_order || 0,
          requires_attachment || false,
          requires_priority_override || false,
          default_priority || "medium",
        ],
      );

      res
        .status(201)
        .json({ message: "Subcategoria criada", id: result.insertId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao criar subcategoria" });
    }
  },
);

app.put(
  "/api/admin/subcategories/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        is_active,
        display_order,
        requires_attachment,
        requires_priority_override,
        default_priority,
      } = req.body;

      await pool.query(
        `UPDATE service_subcategories 
       SET name = ?, description = ?, is_active = ?, display_order = ?, requires_attachment = ?, requires_priority_override = ?, default_priority = ?
       WHERE id = ?`,
        [
          name,
          description,
          is_active,
          display_order,
          requires_attachment,
          requires_priority_override,
          default_priority,
          id,
        ],
      );

      res.json({ message: "Subcategoria atualizada" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao atualizar subcategoria" });
    }
  },
);

app.delete(
  "/api/admin/subcategories/:id",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query("DELETE FROM service_subcategories WHERE id = ?", [id]);
      res.json({ message: "Subcategoria removida" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao remover subcategoria" });
    }
  },
);

// Updated ticket creation endpoint with service and subcategory
app.post(
  "/api/tickets",
  authenticate,
  [
    body("title").notEmpty(),
    body("description").notEmpty(),
    body("department_id").isInt(),
    body("service_type_id").isInt(),
    body("service_subcategory_id").optional().isInt(),
    body("priority").optional().isIn(["low", "medium", "high", "urgent"]),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const {
        title,
        description,
        priority = "medium",
        department_id,
        service_type_id,
        service_subcategory_id,
        service_data = {},
      } = req.body;

      const ticketNumber = await generateTicketNumber();

      // Verify service is available for this department
      const [deptServices] = await pool.query(
        "SELECT id FROM department_services WHERE department_id = ? AND service_type_id = ? AND is_active = 1",
        [department_id, service_type_id],
      );

      if (deptServices.length === 0) {
        return res
          .status(400)
          .json({ error: "Serviço não disponível para este departamento" });
      }

      const deptServiceId = deptServices[0].id;

      // Verify subcategory if provided
      if (service_subcategory_id) {
        const [subcategories] = await pool.query(
          "SELECT id FROM service_subcategories WHERE id = ? AND department_service_id = ? AND is_active = 1",
          [service_subcategory_id, deptServiceId],
        );
        if (subcategories.length === 0) {
          return res
            .status(400)
            .json({ error: "Subcategoria inválida para este serviço" });
        }
      }

      // Get SLA deadlines
      const { responseDeadline, resolutionDeadline } =
        calculateSLADeadlines(priority);

      // Find free agent for auto-assignment
      const freeAgent = await findFreeAgent(department_id);
      const assignedTo = freeAgent?.id || null;

      const [result] = await pool.query(
        `INSERT INTO tickets (
          ticket_number, title, description, priority, department_id, 
          service_type_id, service_subcategory_id, service_data,
          assigned_to, created_by, 
          sla_response_deadline, sla_resolution_deadline, assigned_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ticketNumber,
          title,
          description,
          priority,
          department_id,
          service_type_id,
          service_subcategory_id,
          JSON.stringify(service_data),
          assignedTo,
          req.user.id,
          responseDeadline,
          resolutionDeadline,
          assignedTo ? new Date() : null,
        ],
      );

      await sendTicketNotifications(result.insertId, "created");

      await pool.query(
        "INSERT INTO system_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)",
        [
          req.user.id,
          "create_ticket",
          `Criou ticket ${ticketNumber} - Serviço: ${service_type_id}`,
          req.ip,
        ],
      );

      res.status(201).json({
        message: "Ticket criado com sucesso",
        ticketId: result.insertId,
        ticketNumber,
        assignedTo,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  },
);

// ==================== ROTAS DO SUPERVISOR ====================

// Dashboard do Supervisor
app.get(
  "/api/supervisor/dashboard",
  authenticate,
  authorize("supervisor"),
  async (req, res) => {
    try {
      const { timeRange = "week" } = req.query;

      // Buscar departamento do supervisor
      const [userDepts] = await pool.query(
        "SELECT department_id FROM user_departments WHERE user_id = ? AND is_supervisor = 1",
        [req.user.id],
      );

      if (userDepts.length === 0) {
        return res
          .status(403)
          .json({ error: "Usuário não é supervisor de nenhum departamento" });
      }

      const departmentId = userDepts[0].department_id;

      // Métricas do departamento
      const [metrics] = await pool.query(
        `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status IN ('open', 'in_progress') THEN 1 ELSE 0 END) as open_tickets,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' AND DATE(resolved_at) >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN priority = 'urgent' AND status != 'resolved' THEN 1 ELSE 0 END) as urgent,
        AVG(CASE WHEN first_response_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, created_at, first_response_at) END) as avg_response_hours,
        AVG(CASE WHEN resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, created_at, resolved_at) END) as avg_resolution_hours,
        (SELECT COUNT(*) FROM users u JOIN user_departments ud ON u.id = ud.user_id WHERE ud.department_id = ? AND u.role = 'agent') as agent_count
      FROM tickets 
      WHERE department_id = ?`,
        [departmentId, departmentId],
      );

      // SLA Compliance
      const [slaData] = await pool.query(
        `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN resolved_at <= sla_resolution_deadline THEN 1 ELSE 0 END) as met
      FROM tickets 
      WHERE department_id = ? AND status IN ('resolved', 'closed')`,
        [departmentId],
      );

      const slaCompliance =
        slaData[0]?.total > 0
          ? Math.round((slaData[0].met / slaData[0].total) * 100)
          : 0;

      // Tendência (últimos 7 dias)
      const [trend] = await pool.query(
        `SELECT 
        DATE(created_at) as date,
        COUNT(*) as created,
        SUM(CASE WHEN resolved_at IS NOT NULL AND DATE(resolved_at) = DATE(created_at) THEN 1 ELSE 0 END) as resolved
      FROM tickets 
      WHERE department_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC`,
        [departmentId],
      );

      // Distribuição por prioridade
      const [priorityDist] = await pool.query(
        `SELECT 
        priority as name,
        COUNT(*) as count,
        CASE priority 
          WHEN 'urgent' THEN '#dc2626'
          WHEN 'high' THEN '#f97316' 
          WHEN 'medium' THEN '#eab308'
          WHEN 'low' THEN '#10b981'
        END as color
      FROM tickets 
      WHERE department_id = ? AND status != 'resolved'
      GROUP BY priority`,
        [departmentId],
      );

      // Performance dos agentes
      const [agents] = await pool.query(
        `SELECT 
        u.id, u.name, u.email,
        COUNT(CASE WHEN t.status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress,
        AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, t.created_at, t.resolved_at) END) as avg_resolution,
        ROUND(AVG(CASE WHEN t.resolved_at <= t.sla_resolution_deadline THEN 100 ELSE 0 END)) as sla_compliance,
        AVG(CASE WHEN t.satisfaction IS NOT NULL THEN t.satisfaction END) as satisfaction
      FROM users u
      LEFT JOIN tickets t ON u.id = t.assigned_to
      JOIN user_departments ud ON u.id = ud.user_id
      WHERE ud.department_id = ? AND u.role = 'agent'
      GROUP BY u.id`,
        [departmentId],
      );

      // Atividades recentes
      const [activities] = await pool.query(
        `SELECT l.*, u.name as user_name
      FROM system_logs l
      JOIN users u ON l.user_id = u.id
      JOIN user_departments ud ON u.id = ud.user_id
      WHERE ud.department_id = ?
      ORDER BY l.created_at DESC
      LIMIT 20`,
        [departmentId],
      );

      res.json({
        metrics: {
          total: metrics[0]?.total || 0,
          open: metrics[0]?.open_tickets || 0,
          inProgress: metrics[0]?.in_progress || 0,
          resolved: metrics[0]?.resolved || 0,
          urgent: metrics[0]?.urgent || 0,
          avgResponseTime: parseFloat(metrics[0]?.avg_response_hours) || 0,
          avgResolutionTime: parseFloat(metrics[0]?.avg_resolution_hours) || 0,
          slaCompliance,
          agentCount: metrics[0]?.agent_count || 0,
          satisfaction: 4.6, // Seria calculado a partir de feedbacks
        },
        trend,
        priorityDistribution: priorityDist,
        agentsPerformance: agents,
        recentActivities: activities,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao carregar dashboard" });
    }
  },
);

// Performance dos agentes
app.get(
  "/api/supervisor/agents-performance",
  authenticate,
  authorize("supervisor"),
  async (req, res) => {
    try {
      const [userDepts] = await pool.query(
        "SELECT department_id FROM user_departments WHERE user_id = ? AND is_supervisor = 1",
        [req.user.id],
      );

      if (userDepts.length === 0) {
        return res.status(403).json({ error: "Usuário não é supervisor" });
      }

      const departmentId = userDepts[0].department_id;

      const [agents] = await pool.query(
        `SELECT 
        u.id, u.name, u.email,
        COUNT(CASE WHEN t.status = 'resolved' THEN 1 END) as resolved,
        COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) as in_progress,
        AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR, t.created_at, t.resolved_at) END) as avg_resolution,
        ROUND(AVG(CASE WHEN t.resolved_at <= t.sla_resolution_deadline THEN 100 ELSE 0 END)) as sla_compliance,
        AVG(CASE WHEN t.satisfaction IS NOT NULL THEN t.satisfaction END) as satisfaction
      FROM users u
      LEFT JOIN tickets t ON u.id = t.assigned_to
      JOIN user_departments ud ON u.id = ud.user_id
      WHERE ud.department_id = ? AND u.role = 'agent'
      GROUP BY u.id
      ORDER BY resolved DESC`,
        [departmentId],
      );

      res.json(agents);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao carregar performance" });
    }
  },
);

// Remover membro do departamento
app.delete(
  "/api/admin/departments/:id/members/:userId",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id, userId } = req.params;

      await pool.query(
        "DELETE FROM user_departments WHERE department_id = ? AND user_id = ?",
        [id, userId],
      );

      // Registrar log
      await pool.query(
        "INSERT INTO system_logs (user_id, action, description) VALUES (?, ?, ?)",
        [
          req.user.id,
          "remove_department_member",
          `Removeu usuário ${userId} do departamento ${id}`,
        ],
      );

      res.json({ message: "Membro removido com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao remover membro" });
    }
  },
);

// Atualizar status de supervisor
app.put(
  "/api/admin/departments/:id/members/:userId/supervisor",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id, userId } = req.params;
      const { is_supervisor } = req.body;

      await pool.query(
        "UPDATE user_departments SET is_supervisor = ? WHERE department_id = ? AND user_id = ?",
        [is_supervisor, id, userId],
      );

      res.json({ message: "Status de supervisor atualizado com sucesso" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao atualizar status de supervisor" });
    }
  },
);

// Rota para buscar agentes disponíveis para auto-atribuição
app.get(
  "/api/admin/departments/:id/available-agents",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const [agents] = await pool.query(
        `SELECT u.id, u.name, u.email, 
                    COUNT(t.id) as current_tickets
             FROM users u
             LEFT JOIN tickets t ON t.assigned_to = u.id AND t.status IN ('open', 'in_progress')
             WHERE u.id IN (
                 SELECT user_id FROM user_departments WHERE department_id = ?
             ) AND u.role = 'agent' AND u.status = 'active'
             GROUP BY u.id
             ORDER BY current_tickets ASC`,
        [id],
      );

      res.json(agents);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao buscar agentes disponíveis" });
    }
  },
);

app.post(
  "/api/test-email",
  authenticate,
  authorize("admin"),
  async (req, res) => {
    try {
      const { email } = req.body;
      const testTemplate = emailService.getTicketCreatedTemplate(
        {
          ticket_number: "TEST-001",
          title: "Email de Teste",
          priority: "medium",
          status: "open",
          created_at: new Date(),
          description: "Este é um email de teste do sistema TicketFlow",
        },
        { name: req.user.name },
        `${process.env.APP_URL || "http://localhost:3000"}/dashboard`,
      );

      const result = await emailService.sendEmail(
        email || req.user.email,
        testTemplate.subject,
        testTemplate.html,
      );
      res.json({ message: "Email de teste enviado", result });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erro ao enviar email de teste" });
    }
  },
);

// ==================== INICIALIZAÇÃO ====================

async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Conectado ao MySQL com sucesso");

    if (!fs.existsSync("./uploads")) {
      fs.mkdirSync("./uploads");
    }

    connection.release();
  } catch (error) {
    console.error("❌ Erro ao conectar ao MySQL:", error.message);
    process.exit(1);
  }
}

app.listen(PORT, async () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  await initializeDatabase();
});
