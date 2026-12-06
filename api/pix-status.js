const API_URL = "https://app.horizonpags.com/api/v1/transactions/";
const STATUS_MAP = Object.freeze({
  PENDING: "pending",
  PAID: "approved",
  REFUSED: "failed",
  EXPIRED: "failed",
  REFUNDED: "refunded",
  CHARGEBACK: "chargeback",
});

function error(res, status, message) {
  res.status(status).json({ error: message });
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    error(res, 405, "Método não permitido.");
    return;
  }

  const apiKey = process.env.HORIZON_API_KEY;
  if (!apiKey) {
    error(res, 500, "HORIZON_API_KEY não está configurada no servidor.");
    return;
  }

  const id = req.query && typeof req.query.id === "string" ? req.query.id.trim() : "";
  if (!id || id.length > 200) {
    error(res, 400, "ID da transação inválido.");
    return;
  }

  try {
    const response = await fetch(API_URL + encodeURIComponent(id), {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Accept": "application/json",
      },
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
        message || "Não foi possível consultar o pagamento.");
      return;
    }

    const status = data && STATUS_MAP[String(data.status || "").toUpperCase()];
    if (!status || !data.id) {
      error(res, 502, "A resposta da Horizon não contém um status válido.");
      return;
    }

    res.status(200).json({
      status: status,
      transaction_id: String(data.id),
    });
  } catch (err) {
    error(res, 502, "Não foi possível consultar o pagamento. Tente novamente.");
  }
};
