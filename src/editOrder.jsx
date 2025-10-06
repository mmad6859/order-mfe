import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import axios from "axios";

const ORDERS_API_URL = "http://localhost:3000/api/orders"; // your BFF endpoint

export default function EditOrderForm({ open, onClose, order }) {
  const [formData, setFormData] = useState({
    deliveryLocation: "",
    contactNumber: "",
    specialRemarks: "",
  });
  const [loading, setLoading] = useState(false);

  // Populate form with order data when component mounts or order changes
  useEffect(() => {
    if (order) {
      setFormData({
        deliveryLocation: order.deliveryLocation || "",
        contactNumber: order.contactNumber || "",
        specialRemarks: order.specialRemarks || "",
      });
    }
  }, [order]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const response = await axios.patch(`${ORDERS_API_URL}/${order.id}`, formData);
      console.log("Order updated:", response.data);
      alert("Order updated successfully!");
      onClose(response.data); // optionally pass back updated order
    } catch (err) {
      console.error("Error updating order:", err);
      alert(err.response?.data?.error || "Failed to update order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose()}>
      <DialogTitle>Edit Order #{order?.id}</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
        <TextField
          label="Delivery Location"
          value={formData.deliveryLocation}
          onChange={handleChange("deliveryLocation")}
          fullWidth
        />
        <TextField
          label="Contact Number"
          value={formData.contactNumber}
          onChange={handleChange("contactNumber")}
          fullWidth
        />
        <TextField
          label="Special Remarks"
          value={formData.specialRemarks}
          onChange={handleChange("specialRemarks")}
          fullWidth
          multiline
          rows={3}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => onClose()} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained">
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}
