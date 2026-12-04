order_css = """

/* ====================================================================
   ORDER WORKFLOW: DECLINE, RATINGS WITH PHOTO PROOF & REFUND REQUEST
   ==================================================================== */

/* Interactive Star Rating Picker */
.star-rating-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 0;
}

.star-rating-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  color: #CBD5E1;
  transition: transform 0.15s ease, color 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.star-rating-btn.active, .star-rating-btn.hover {
  color: #F59E0B;
  transform: scale(1.15);
}

/* Review Proof Photos Grid */
.review-proof-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.review-proof-photo {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid var(--border-color, #E2E8F0);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.review-proof-photo:hover {
  transform: scale(1.08);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Status Badges */
.order-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
}

.status-pending {
  background: #EFF6FF;
  color: #1D4ED8;
  border: 1px solid #BFDBFE;
}

.status-preparing {
  background: #F0FDF4;
  color: #15803D;
  border: 1px solid #BBF7D0;
}

.status-transit {
  background: #FEF3C7;
  color: #B45309;
  border: 1px solid #FDE68A;
}

.status-delivered {
  background: #DCFCE7;
  color: #166534;
  border: 1px solid #86EFAC;
}

.status-cancelled {
  background: #FEE2E2;
  color: #991B1B;
  border: 1px solid #FECACA;
}

.status-refund {
  background: #FFF1F2;
  color: #BE123C;
  border: 1px solid #FECDD3;
}
"""

with open('agrimatch-nv/assets/css/styles.css', 'a', encoding='utf-8') as f:
    f.write(order_css)

print("Appended Order Workflow CSS successfully.")
