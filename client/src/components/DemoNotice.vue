<template>
  <div class="demo-notice" role="status">
    <span class="demo-badge">DEMO</span>
    <p>Bản demo giao diện: phòng chỉ tồn tại trên trình duyệt này, chưa kết nối online.</p>
  </div>
</template>

<style scoped>
.demo-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border: 1px solid #e6d5b8;
  border-radius: 12px;
  background: #fdf6e7;
  color: #6b4e23;
  font-size: 0.85rem;
  line-height: 1.4;
}

.demo-badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  background: #d29a4d;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.demo-notice p {
  margin: 0;
}
</style>
