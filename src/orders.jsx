import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Drawer,
  TextField,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axios from "axios";
import { formatDistanceToNow } from "date-fns";
import EditOrderForm from "./editOrder";

const ORDERS_API_URL = "http://localhost:3000/api/orders";


export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openCartDrawer, setOpenCartDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [formData, setFormData] = useState({
      deliveryLocation: "",
      contactNumber: "",
      specialRemarks: "",
    });

    useEffect(() => {
        if (selectedOrder) {
          setFormData({
            deliveryLocation: selectedOrder.deliveryLocation || "",
            contactNumber: selectedOrder.contactNumber || "",
            specialRemarks: selectedOrder.specialRemarks || "",
          });
        }
      }, [selectedOrder]);

      const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };
  

  // Mock API fetch
  const fetchCustomerOrders = async () => {
  setLoading(true);
  try {
    const savedUserRaw = localStorage.getItem("loggedInUser");
    if (!savedUserRaw) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const userId = JSON.parse(savedUserRaw).id;

    const response = await axios.get(`http://localhost:3000/api/orders/user/${userId}`);
    console.log("Fetched orders:", response.data.content);
    // Assuming response.data contains an array of orders
    setOrders(response.data.content || []);
  } catch (err) {
    console.error("Error fetching orders:", err);
    setOrders([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchCustomerOrders();
  }, []);

  const handleViewCart = (order) => {
    setSelectedOrder(order);
    setOpenCartDrawer(true);
  };

  const handleEditOrder = (order) => {
  setSelectedOrder(order); // pass the full order to the EditOrderForm
  setEditMode(true);       // open the edit dialog
};

  const handleSaveOrder = async() => {
     if (!selectedOrder) return;
    setLoading(true);
    try {
      const response = await axios.patch(`${ORDERS_API_URL}/${selectedOrder.id}`, formData);
      console.log("Order updated:", response.data);
      alert("Order updated successfully!");
    } catch (err) {
      console.error("Error updating order:", err);
      alert(err.response?.data?.error || "Failed to update order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, mt: "64px" }}>
      <Typography variant="h5" mb={3}>
        My Orders
      </Typography>

      {loading ? (
        <Typography>Loading...</Typography>
      ) : orders.length === 0 ? (
        <Typography>No orders found.</Typography>
      ) : (
        orders.map((order) => (
          <Paper key={order.id} sx={{ p: 2, mb: 2 }} elevation={3}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body1" noWrap>
                  Order #{order.id}
                </Typography>
                <Box sx={{ flex: 1, minWidth: 0 }}>
  <Typography variant="body2" color="text.secondary">
     Date: {formatDistanceToNow(new Date(order.orderDate), { addSuffix: true })} | Contact No: {order.contactNumber} | Status: {order.status}
  </Typography>
</Box>
                <Typography variant="body2" noWrap>
                  Address: {order.deliveryLocation}
                </Typography>
                <Typography variant="body2" noWrap>
                  Notes: {order.specialRemarks || "—"}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
                

                {(order.status === "PENDING" || order.status === "PROCESSING"  ) && (
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() => handleEditOrder(order)}
                  >
                    Edit
                  </Button>
                )}
              </Box>
            </Stack>
          </Paper>
        ))
      )}

      

      {/* Edit Delivery Address & Notes Drawer */}
      <Drawer
        anchor="right"
        open={editMode}
        onClose={() => setEditMode(false)} 
        PaperProps={{ sx: { width: 350, p: 2 } }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="h6">Edit Order #{selectedOrder?.id}</Typography>
          <IconButton onClick={() => setEditMode(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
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
                </Box>
                
        <Button
          variant="contained"
          sx={{ mt: 2 }}
          fullWidth
          onClick={handleSaveOrder}
        >
          Save
        </Button>
      </Drawer>
    
    </Box>
  );
}
