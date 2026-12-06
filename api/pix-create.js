const API_URL = "https://app.horizonpags.com/api/v1/transactions";
const PRODUCTS = Object.freeze({
  roletapremiada: { title: "Roleta Premiada", unitPriceCents: 500, minQuantity: 3 },
  soouro: { title: "Só Ouro", unitPriceCents: 250, minQuantity: 3 },
  cacaaotesouro: { title: "Caça ao Tesouro", unitPriceCents: 1000, minQuantity: 3 },
  trevodasorte: { title: "Trevo da Sorte", unitPriceCents: 250, minQuantity: 3 },
  vip: { title: "VIP", unitPriceCents: 2000, minQuantity: 1 },
});

const MAX_QUANTITY = 15;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function digits(value) {
  return String(value || "").replace(/\D/g, "");
}

function error(res, status, message) {
  res.status(status).json({ error: message });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    error(res, 405, "Método não permitido.");
    return;
  }

  const apiKey = process.env.HORIZON_API_KEY;
  if (!apiKey) {
    error(res, 500, "HORIZON_API_KEY não está configurada no servidor.");
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      error(res, 400, "Corpo da requisição inválido.");
      return;
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    error(res, 400, "Corpo da requisição inválido.");
    return;
  }

  const productId = typeof body.product === "string" ? body.product : "";
  const product = Object.prototype.hasOwnProperty.call(PRODUCTS, productId)
    ? PRODUCTS[productId]
    : null;
  const quantity = Number(body.quantity);
  if (!product || !Number.isInteger(quantity) ||
      quantity < product.minQuantity || quantity > MAX_QUANTITY) {
    error(res, 400, "Produto ou quantidade inválida.");
    return;
  }

  const idempotencyKey = String(body.idempotencyKey || "");
  if (!UUID_PATTERN.test(idempotencyKey)) {
    error(res, 400, "Chave de idempotência inválida.");
    return;
  }

  const customerData = body.customer || {};
  const customer = {
    name: String(customerData.name || "").trim(),
    email: String(customerData.email || "").trim(),
    document: digits(customerData.document),
    phone: digits(customerData.phone),
  };
  if (!customer.name || customer.name.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
      customer.email.length > 254 ||
      ![11, 14].includes(customer.document.length) ||
      !/^\d{10,13}$/.test(customer.phone)) {
    error(res, 400, "Informe nome, e-mail, CPF/CNPJ e telefone válidos.");
    return;
  }

  const amountCents = product.unitPriceCents * quantity;
  const externalRef = "raspadinhas-" + idempotencyKey;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Idempotency-Key": idempotencyKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        amountCents: amountCents,
        description: product.title + " - " + quantity + " unidade(s)",
        externalRef: externalRef,
        customer: customer,
      }),
    });

    let data;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    if (!response.ok) {
      const message = data && data.error && data.error.message;
      error(res, response.status >= 400 && response.status < 500 ? response.status : 502,
        message || "Não foi possível criar a cobrança Pix.");
      return;
    }

    const pix = data && data.pix;
    if (!data || !data.id || !pix || !pix.code ||
        Number(data.amountCents) !== amountCents) {
      error(res, 502, "A resposta da Horizon não contém uma cobrança válida.");
      return;
    }

    res.status(200).json({
      transaction_id: data.id,
      reference: externalRef,
      qr_code: pix.code,
      qr_code_base64: pix.qrCodeDataUrl || "",
      amount: amountCents,
      target: "comprou-" + productId + "-" + quantity + ".html",
    });
  } catch (err) {
    error(res, 502, "Não foi possível conectar à Horizon. Tente novamente.");
  }
};
