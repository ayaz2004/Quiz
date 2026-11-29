import * as brevo from "@getbrevo/brevo";
import { renderEmail, siteUrl, SITE_NAME } from "./emailTemplates.js";

const apiInstance = new brevo.TransactionalEmailsApi();
apiInstance.setApiKey(
  brevo.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

export async function sendTransactionalEmail({ to, subject, html, text }) {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_USER) {
    throw new Error("Email is not configured");
  }

  const sendSmtpEmail = new brevo.SendSmtpEmail();
  sendSmtpEmail.sender = { name: SITE_NAME, email: process.env.EMAIL_USER };
  sendSmtpEmail.to = [{ email: to }];
  sendSmtpEmail.subject = subject;
  sendSmtpEmail.htmlContent = html;
  if (text) sendSmtpEmail.textContent = text;
  if (process.env.EMAIL_REPLY_TO) {
    sendSmtpEmail.replyTo = { email: process.env.EMAIL_REPLY_TO, name: SITE_NAME };
  }

  await apiInstance.sendTransacEmail(sendSmtpEmail);
}

export async function sendVerificationEmail(to, token) {
  const url = `${siteUrl()}/verify-email/${token}`;
  const { html, text } = renderEmail({
    preheader: `Confirm your email to finish setting up your ${SITE_NAME} account.`,
    title: "Confirm your email address",
    intro: [
      `Welcome to ${SITE_NAME}!`,
      "Please confirm this is your email address so we can finish setting up your account.",
    ],
    action: { label: "Verify email", url },
    note: [
      "This link expires in 24 hours.",
      `If you didn't create a ${SITE_NAME} account, you can safely ignore this email.`,
    ],
  });

  await sendTransactionalEmail({ to, subject: `Verify your email for ${SITE_NAME}`, html, text });
}

export async function sendPasswordResetEmail(to, token) {
  const url = `${siteUrl()}/reset-password/${token}`;
  const { html, text } = renderEmail({
    preheader: `Reset the password for your ${SITE_NAME} account.`,
    title: "Reset your password",
    intro: [
      `We received a request to reset the password for your ${SITE_NAME} account.`,
      "Click the button below to choose a new password.",
    ],
    action: { label: "Reset password", url },
    note: [
      "This link expires in 1 hour.",
      "If you didn't ask to reset your password, ignore this email. Your password won't change.",
    ],
  });

  await sendTransactionalEmail({ to, subject: `Reset your ${SITE_NAME} password`, html, text });
}

export async function sendResultUpdateEmail({
  to,
  courseName,
  courseTypeName,
  notificationId,
  resultLink,
}) {
  const site = siteUrl();
  const viewUrl = `${site}/tracked-results?n=${notificationId}`;
  const { html, text } = renderEmail({
    preheader: `New result update for ${courseName}.`,
    title: "A result you track was updated",
    intro: ["We found a new or updated JMI result for a course you're tracking."],
    details: [
      { label: "Course", value: courseName },
      ...(courseTypeName ? [{ label: "Type", value: courseTypeName }] : []),
    ],
    action: { label: "View tracked result", url: viewUrl },
    links: resultLink ? [{ label: "Open the result PDF / link", url: resultLink }] : [],
    note: [
      `You're getting this because you track this course on ${SITE_NAME}.`,
      `Manage your tracked courses at ${site}/tracked-results.`,
    ],
  });

  await sendTransactionalEmail({
    to,
    subject: `JMI result update: ${courseName}`,
    html,
    text,
  });
}
