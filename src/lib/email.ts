import "server-only";
import { business, fullAddress, type PharmacyLocation } from "@/config/business";
import { formatPrice } from "./format";
import { describeHours } from "./hours";
import type { Order } from "./orders";

type Email = { to: string; subject: string; html: string; replyTo?: string };

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || business.url;

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

/** Dërgon me Resend. Nuk hedh gabim: porosia nuk duhet të dështojë nga email-i. */
export async function sendEmail({ to, subject, html, replyTo }: Email) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`[email] RESEND_API_KEY mungon; nuk u dërgua: ${subject}`);
    return false;
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${business.name} <porosi@${business.domain}>`,
        to,
        subject,
        html,
        reply_to: replyTo,
      }),
    });
    if (!response.ok) {
      console.error(`[email] Resend ${response.status}: ${await response.text()}`);
    }
    return response.ok;
  } catch (error) {
    console.error(`[email] ${(error as Error).message}`);
    return false;
  }
}

function layout(title: string, body: string) {
  return `<!doctype html><html lang="sq"><body style="margin:0;background:#f6f8fb;font-family:Arial,sans-serif;color:#191f2b">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#fff;border-radius:16px;padding:28px">
<p style="margin:0 0 20px;font-size:18px;font-weight:bold;color:#1c6e3d">${business.name}</p>
<h1 style="font-size:20px;margin:0 0 16px">${title}</h1>
${body}
</div></div></body></html>`;
}

function orderTable(order: Order) {
  const row = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:6px 0;${bold ? "font-weight:bold" : ""}">${label}</td><td align="right" style="padding:6px 0;white-space:nowrap;${bold ? "font-weight:bold" : ""}">${value}</td></tr>`;
  return `<table width="100%" style="border-collapse:collapse;font-size:14px;border-top:1px solid #e5e9f0">
${order.items
  .map((item) =>
    row(`${item.quantity} × ${escapeHtml(item.product_name)}`, formatPrice(item.line_total)),
  )
  .join("")}
${row("Nëntotali", formatPrice(order.subtotal))}
${row("Transporti", formatPrice(order.shipping_fee))}
${row("Totali", formatPrice(order.total), true)}
</table>`;
}

function destination(order: Order, locations: PharmacyLocation[]) {
  if (order.delivery_method === "delivery") {
    return `<p><b>Dërgesë në adresë:</b> ${escapeHtml(`${order.street}, ${order.city}`)}${
      order.courier_note ? `<br>Shënim: ${escapeHtml(order.courier_note)}` : ""
    }</p>`;
  }
  const location = locations.find((l) => l.id === order.pickup_location);
  if (!location) return "";
  return `<p><b>Tërheqje në farmaci:</b> ${escapeHtml(location.name)}<br>${escapeHtml(
    fullAddress(location),
  )}<br>${describeHours(location).map(escapeHtml).join("<br>")}</p>`;
}

export function customerEmail(
  order: Order,
  locations: PharmacyLocation[],
  replyTo: string,
): Email {
  const payment =
    order.delivery_method === "delivery" ? "cash në dorëzim" : "cash në farmaci";
  return {
    to: order.email!,
    // Adresa porosi@… vetëm dërgon; përgjigjet shkojnë te email-i i farmacisë.
    replyTo,
    subject: `Porosia ${order.order_number} u regjistrua`,
    html: layout(
      `Faleminderit, ${escapeHtml(order.first_name)}!`,
      `<p>Porosia juaj <b>${order.order_number}</b> u regjistrua. Do t'ju telefonojmë për ta konfirmuar.</p>
${orderTable(order)}${destination(order, locations)}
<p>Pagesa: ${payment}.</p>`,
    ),
  };
}

export function pharmacyEmail(
  order: Order,
  locations: PharmacyLocation[],
  to: string,
): Email {
  return {
    to,
    replyTo: order.email ?? undefined,
    subject: `Porosi e re ${order.order_number} – ${formatPrice(order.total)}`,
    html: layout(
      `Porosi e re ${order.order_number}`,
      `<p><b>${escapeHtml(`${order.first_name} ${order.last_name}`)}</b><br>
<a href="tel:${escapeHtml(order.phone)}">${escapeHtml(order.phone)}</a>${
        order.email ? `<br>${escapeHtml(order.email)}` : ""
      }</p>
${destination(order, locations)}${orderTable(order)}
<p><a href="${siteUrl()}/admin/porosite/${order.id}">Hape porosinë në panel</a></p>`,
    ),
  };
}

export function contactEmail(
  to: string,
  data: { name: string; phone: string; email: string; message: string },
): Email {
  return {
    to,
    replyTo: data.email || undefined,
    subject: `Mesazh nga website: ${data.name}`,
    html: layout(
      "Mesazh i ri nga formulari i kontaktit",
      `<p><b>${escapeHtml(data.name)}</b><br>${escapeHtml(data.phone)}<br>${escapeHtml(data.email)}</p>
<p style="white-space:pre-line">${escapeHtml(data.message)}</p>`,
    ),
  };
}
