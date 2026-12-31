const Supplier = require("../Models/Supplier");
const { sendError } = require("../utilis/ordersUtilis");

// Get All Suppliers
async function getSuppliers(req, res, next) {
  try {
    const suppliers = await Supplier.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      suppliers,
    });
  } catch (error) {
    next(error);
  }
}

// Get One Supplier
async function getSupplier(req, res, next) {
  try {
    const supplier = await Supplier.findById(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "المورد غير موجود",
      });
    }

    return res.status(200).json({
      success: true,
      supplier,
    });
  } catch (error) {
    next(error);
  }
}

// Create Supplier
async function createSupplier(req, res, next) {
  try {
    const { name, phone, email, address, notes } = req.body;

    if (!name?.trim()) {
      return sendError(
        res,
        400,
        "NAME_EMPTY",
        "The name field cannot be left blank."
      );
    }

    const supplier = await Supplier.create({
      name: name.trim(),
      phone,
      email,
      address,
      notes,
    });

    return res.status(201).json({
      success: true,
      code: "SUPPLIER_CREATED_SUCCESSFULLY",
      supplier,
    });
  } catch (error) {
    next(error);
  }
}

// Update Supplier
async function updateSupplier(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "المورد غير موجود",
      });
    }

    return res.status(200).json({
      success: true,
      message: "تم تعديل بيانات المورد بنجاح",
      supplier,
    });
  } catch (error) {
    next(error);
  }
}

// Delete Supplier
async function deleteSupplier(req, res, next) {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        code: "SUPPLIER_NOT_FOUND",
        message: "المورد غير موجود",
      });
    }

    return res.status(200).json({
      success: true,
      code: "SUPPLIER_DELETED_SUCCESSFULLY",
      supplier,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};