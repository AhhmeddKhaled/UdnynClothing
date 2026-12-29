const VALID_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "shipping",
  "delivered",
  "cancelled",
  "returned",
];

const ALLOWED_PAYMENT_METHODS = [
  "cash",
  "cod",
  "credit",
  "bank_transfer",
  "vodafone_cash",
  "wallet",
  "card",
  "other",
];

const EGYPTIAN_GOVERNORATES = [
  "cairo",
  "giza",
  "alexandria",
  "qalyubia",
  "beheira",
  "matrouh",
  "damietta",
  "dakahlia",
  "kafrElSheikh",
  "gharbia",
  "monufia",
  "sharqia",
  "portSaid",
  "ismailia",
  "suez",
  "sharmElSheikh",
  "faiyum",
  "beniSuef",
  "minya",
  "asyut",
  "sohag",
  "qena",
  "luxor",
  "aswan",
  "redSea",
];

const ALLOWED_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipping", "cancelled"],
  shipping: ["delivered"],
  delivered: [],
  cancelled: [],
  returned: [],
};

module.exports = {
  ALLOWED_TRANSITIONS,
  EGYPTIAN_GOVERNORATES,
  VALID_STATUSES,
  ALLOWED_PAYMENT_METHODS
};
