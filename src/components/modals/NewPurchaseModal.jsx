
import React, { useEffect, useMemo, useState } from 'react';

import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  Add,
  Close,
  Delete,
  Inventory2Outlined,
  LocalShippingOutlined,
  PaymentsOutlined,
  Save,
} from '@mui/icons-material';

import { formatVND } from '../../utils/formatters';

const PRIMARY = '#1766b1';

const normalizeText = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim()
    .toLowerCase();

const formatNumber = (value) => {
  if (value === '' || value === null || value === undefined) {
    return '';
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString('vi-VN')
    : '';
};

const normalizeNumber = (value) => {
  const digits = String(value).replace(/\D/g, '');

  if (!digits) return '';

  return digits.replace(/^0+(?=\d)/, '');
};

function NumberField({
  label,
  value,
  onChange,
  placeholder = '0',
  sx,
  ...props
}) {
  return (
    <TextField
      {...props}
      fullWidth
      size="small"
      label={label}
      value={formatNumber(value)}
      placeholder={placeholder}
      onChange={(event) =>
        onChange(normalizeNumber(event.target.value))
      }
      inputProps={{
        inputMode: 'numeric',
        style: { textAlign: 'right' },
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 1.8,
          backgroundColor: '#fff',
          minHeight: 40,
          fontSize: 13,
        },
        '& .MuiInputLabel-root': {
          fontSize: 13,
        },
        ...sx,
      }}
    />
  );
}

const compactFieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 1.8,
    backgroundColor: '#fff',
    minHeight: 40,
    fontSize: 13,
  },
  '& .MuiInputLabel-root': {
    fontSize: 13,
  },
  '& .MuiInputBase-input': {
    py: 1,
  },
};

export default function NewPurchaseModal({ s }) {
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false);
  const [ingredientDialogOpen, setIngredientDialogOpen] = useState(false);

  const [supplierName, setSupplierName] = useState('');
  const [ingredientName, setIngredientName] = useState('');
  const [ingredientUnit, setIngredientUnit] = useState('kg');
  const [ingredientPrice, setIngredientPrice] = useState('');

  const [savingSupplier, setSavingSupplier] = useState(false);
  const [savingIngredient, setSavingIngredient] = useState(false);
  const [savingPO, setSavingPO] = useState(false);

  // =====================================================
  // NHÀ CUNG CẤP
  // =====================================================

  const suppliers = useMemo(() => {
    const source = Array.isArray(s.suppliers) ? s.suppliers : [];
    const unique = new Map();

    source
      .filter((item) => item && item.active !== false)
      .forEach((item) => {
        const key = normalizeText(item.name);

        if (key && !unique.has(key)) {
          unique.set(key, item);
        }
      });

    return Array.from(unique.values());
  }, [s.suppliers]);

  // =====================================================
  // DANH SÁCH HÀNG HÓA
  // =====================================================

  const ingredients = useMemo(() => {
    const source = Array.isArray(s.INGREDIENTS)
      ? s.INGREDIENTS
      : Array.isArray(s.ingredients)
        ? s.ingredients
        : [];

    const unique = new Map();

    source
      .filter((item) => item && item.active !== false)
      .forEach((item) => {
        const key = normalizeText(item.name);

        if (key && !unique.has(key)) {
          unique.set(key, item);
        }
      });

    return Array.from(unique.values());
  }, [s.INGREDIENTS, s.ingredients]);

  const poItems = Array.isArray(s.newPOItems)
    ? s.newPOItems
    : [];

  // =====================================================
  // TỰ CHỌN NHÀ CUNG CẤP
  // =====================================================

  useEffect(() => {
    if (!s.isNewPOOpen || !suppliers.length) return;

    const selected = suppliers.some(
      (item) =>
        String(item.id) === String(s.newPOSupplier || '')
    );

    if (!selected) {
      s.setNewPOSupplier(String(suppliers[0].id));
    }
  }, [
    s.isNewPOOpen,
    s.newPOSupplier,
    s.setNewPOSupplier,
    suppliers,
  ]);

  // =====================================================
  // TÍNH TIỀN
  // =====================================================

  const total = poItems.reduce(
    (sum, item) =>
      sum +
      (Number(item.qty) || 0) *
        (Number(item.unitPrice) || 0),
    0
  );

  const payNow = Math.max(0, Number(s.newPOPayNow) || 0);
  const remaining = Math.max(0, total - payNow);

  const notify = (message, type = 'error') => {
    if (typeof s.showToast === 'function') {
      s.showToast(message, type);
    }
  };

  // =====================================================
  // ĐÓNG MODAL
  // =====================================================

  const closeModal = () => {
    if (savingPO) return;

    s.setIsNewPOOpen(false);
  };

  // =====================================================
  // XÓA DÒNG HÀNG
  // =====================================================

  const handleRemoveRow = (index) => {
    const remainingRows = poItems.filter(
      (_, i) => i !== index
    );

    s.setNewPOItems(
      remainingRows.length
        ? remainingRows
        : [{ ingredientId: '', qty: 1, unitPrice: 0 }]
    );
  };

  // =====================================================
  // THÊM DÒNG HÀNG
  // =====================================================

  const handleAddRow = () => {
    s.setNewPOItems((prev) => [
      ...prev,
      {
        ingredientId: '',
        qty: 1,
        unitPrice: 0,
      },
    ]);
  };

  // =====================================================
  // CHỌN HÀNG HÓA
  // =====================================================

  const handleSelectIngredient = (index, ingredient) => {
    s.updatePORow(
      index,
      'ingredientId',
      ingredient?.id || ''
    );
  };

  // =====================================================
  // THÊM NHÀ CUNG CẤP
  // =====================================================

  const handleCreateSupplier = async () => {
    const name = supplierName.trim();

    if (!name) {
      notify('Vui lòng nhập tên nhà cung cấp!');
      return;
    }

    const duplicated = suppliers.some(
      (item) =>
        normalizeText(item.name) === normalizeText(name)
    );

    if (duplicated) {
      notify('Nhà cung cấp này đã tồn tại!');
      return;
    }

    setSavingSupplier(true);

    try {
      const created = await s.handleAddSupplier?.({ name });

      if (!created) {
        notify('Chưa nhận được kết quả tạo nhà cung cấp!');
        return;
      }

      const createdId =
        typeof created === 'string' ? created : created.id;

      if (createdId) {
        s.setNewPOSupplier(String(createdId));
      }

      setSupplierName('');
      setSupplierDialogOpen(false);
    } catch (error) {
      console.error('Lỗi thêm nhà cung cấp:', error);
      notify('Không thể thêm nhà cung cấp!');
    } finally {
      setSavingSupplier(false);
    }
  };

  // =====================================================
  // THÊM HÀNG HÓA MỚI
  // =====================================================

  const handleCreateIngredient = async () => {
    const name = ingredientName.trim();

    if (!name) {
      notify('Vui lòng nhập tên hàng hóa!');
      return;
    }

    const duplicated = ingredients.some(
      (item) =>
        normalizeText(item.name) === normalizeText(name)
    );

    if (duplicated) {
      notify('Hàng hóa này đã tồn tại!');
      return;
    }

    setSavingIngredient(true);

    try {
      const defaultPrice = Math.max(
        0,
        Number(ingredientPrice) || 0
      );

      const created = await s.handleAddIngredient?.({
        name,
        unit: ingredientUnit.trim() || 'kg',
        defaultPrice,
      });

      if (!created) {
        notify('Chưa nhận được kết quả tạo hàng hóa!');
        return;
      }

      const createdId =
        typeof created === 'string' ? created : created.id;

      if (!createdId) {
        notify('Không lấy được mã hàng hóa vừa tạo!');
        return;
      }

      const emptyIndex = poItems.findIndex(
        (item) => !item.ingredientId
      );

      if (emptyIndex >= 0) {
        s.updatePORow(
          emptyIndex,
          'ingredientId',
          createdId
        );
      } else {
        s.setNewPOItems((prev) => [
          ...prev,
          {
            ingredientId: createdId,
            qty: 1,
            unitPrice:
              Number(created.defaultPrice) || defaultPrice,
          },
        ]);
      }

      setIngredientName('');
      setIngredientUnit('kg');
      setIngredientPrice('');
      setIngredientDialogOpen(false);
    } catch (error) {
      console.error('Lỗi tạo hàng hóa:', error);
      notify('Không thể tạo hàng hóa!');
    } finally {
      setSavingIngredient(false);
    }
  };

  // =====================================================
  // LƯU PHIẾU NHẬP
  // =====================================================

  const handleCreatePO = async () => {
    if (!s.newPOSupplier) {
      notify('Vui lòng chọn nhà cung cấp!');
      return;
    }

    const validItems = poItems.filter(
      (item) =>
        String(item.ingredientId || '').trim() &&
        Number(item.qty) > 0
    );

    if (!validItems.length) {
      notify('Vui lòng chọn hàng hóa và nhập số lượng lớn hơn 0!');
      return;
    }

    const invalidPrice = validItems.some(
      (item) =>
        !Number.isFinite(Number(item.unitPrice)) ||
        Number(item.unitPrice) < 0
    );

    if (invalidPrice) {
      notify('Vui lòng kiểm tra đơn giá nhập!');
      return;
    }

    if (payNow > total) {
      notify('Số tiền thanh toán không được lớn hơn tổng tiền phiếu nhập!');
      return;
    }

    const fromShiftCash =
      payNow > 0 &&
      s.newPOPayMethod === 'cash' &&
      s.newPOFromShiftCash;

    if (
      fromShiftCash &&
      (s.shiftLoading || s.shiftClosed || !s.shiftId)
    ) {
      notify(
        'Ca làm việc đã chốt hoặc chưa sẵn sàng. Không thể chi tiền từ két ca!'
      );
      return;
    }

    setSavingPO(true);

    try {
      await s.handleCreatePO?.();
    } catch (error) {
      console.error('Lỗi tạo phiếu nhập:', error);
      notify('Không thể tạo phiếu nhập hàng!');
    } finally {
      setSavingPO(false);
    }
  };

  if (!s.isNewPOOpen) return null;

  return (
    <>
      <Dialog
        open={Boolean(s.isNewPOOpen)}
        onClose={closeModal}
        maxWidth={false}
        fullWidth={false}
        scroll="paper"
        sx={{
          '& .MuiDialog-container': {
            width: '100%',
            maxWidth: '100%',
            p: 0,
          },
          '& .MuiDialog-paper': {
            width: {
              xs: '98vw',
              sm: '620px',
              md: '680px',
              lg: '680px',
            },
            maxWidth: {
              xs: '98vw',
              sm: '620px',
              md: '680px',
              lg: '680px',
            },
            minWidth: 0,
            boxSizing: 'border-box',
            margin: {
              xs: '8px auto',
              sm: '32px auto',
            },
            borderRadius: {
              xs: '8px',
              sm: '20px',
            },
            overflow: 'hidden',
            maxHeight: '94dvh',
          },
        }}
      >
        {/* TIÊU ĐỀ */}
        <DialogTitle
          sx={{
            position: 'relative',
            px: { xs: 1.5, sm: 2.5 },
            py: 1.5,
            pr: 6,
            color: '#fff',
            background: 'linear-gradient(110deg, #1766b1, #2585cf)',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'rgba(255,255,255,0.16)',
                flexShrink: 0,
              }}
            >
              <Inventory2Outlined />
            </Box>

            <Box flex={1} minWidth={0}>
              <Typography
                sx={{
                  fontSize: { xs: 14, sm: 16 },
                  fontWeight: 700,
                  lineHeight: 1.35,
                  letterSpacing: 0.1,
                  color: '#fff',
                }}
              >
                Tạo phiếu nhập hàng
              </Typography>

              <Typography
                sx={{
                  mt: 0.35,
                  fontSize: { xs: 10, sm: 11 },
                  lineHeight: 1.4,
                  color: 'rgba(255,255,255,0.85)',
                  fontWeight: 400,
                }}
              >
                Nhập hàng hóa, số lượng và thông tin thanh toán
              </Typography>
            </Box>
          </Stack>

          <IconButton
            onClick={closeModal}
            disabled={savingPO}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: '#fff',
              width: 32,
              height: 32,
            }}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        {/* NỘI DUNG */}
        <DialogContent
          dividers
          sx={{
            p: { xs: 1.25, sm: 2 },
            bgcolor: '#f5f8fc',
          }}
        >
          <Stack spacing={1.5}>
            {/* NHÀ CUNG CẤP */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.25, sm: 1.75 },
                border: '1px solid #e2e8f0',
                borderRadius: 2,
                bgcolor: '#fff',
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '145px minmax(0, 1fr) auto',
                  },
                  gap: 1.25,
                  alignItems: 'center',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <LocalShippingOutlined sx={{ color: PRIMARY }} />
                  <Typography fontSize={13} fontWeight={700}>
                    Nhà cung cấp
                  </Typography>
                </Stack>

                <Autocomplete
                  fullWidth
                  options={suppliers}
                  value={
                    suppliers.find(
                      (item) =>
                        String(item.id) ===
                        String(s.newPOSupplier || '')
                    ) || null
                  }
                  onChange={(_, value) =>
                    s.setNewPOSupplier(
                      value ? String(value.id) : ''
                    )
                  }
                  getOptionLabel={(option) => option.name || ''}
                  isOptionEqualToValue={(option, value) =>
                    String(option.id) === String(value.id)
                  }
                  noOptionsText="Chưa có nhà cung cấp"
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      placeholder="Tìm và chọn nhà cung cấp..."
                      sx={compactFieldSx}
                    />
                  )}
                />

                <Button
                  variant="outlined"
                  size="medium"
                  startIcon={<Add />}
                  onClick={() => setSupplierDialogOpen(true)}
                  sx={{
                    minWidth: { xs: '100%', sm: 155 },
                    height: 40,
                    borderRadius: 1.8,
                    textTransform: 'none',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Thêm nhà cung cấp
                </Button>
              </Box>
            </Paper>

            {/* DANH SÁCH HÀNG HÓA */}
            <Paper
              elevation={0}
              sx={{
                border: '1px solid #e2e8f0',
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: '#fff',
              }}
            >
              {/* TIÊU ĐỀ NHÓM */}
              <Box
                sx={{
                  px: { xs: 1.25, sm: 2 },
                  py: 1.25,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Inventory2Outlined sx={{ color: PRIMARY }} />

                  <Typography fontSize={13} fontWeight={700}>
                    Nhập hàng
                  </Typography>
                </Stack>

                <Button
                  variant="outlined"
                  size="medium"
                  startIcon={<Add />}
                  onClick={() => setIngredientDialogOpen(true)}
                  sx={{
                    minWidth: { xs: 125, sm: 140 },
                    height: 40,
                    borderRadius: 1.8,
                    textTransform: 'none',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Thêm tên hàng
                </Button>
              </Box>

              {/* CÁC DÒNG HÀNG */}
              <Stack divider={<Divider flexItem />}>
                {poItems.map((row, index) => {
                  const selectedIngredient =
                    ingredients.find(
                      (item) =>
                        String(item.id) ===
                        String(row.ingredientId || '')
                    ) || null;

                  const lineTotal =
                    (Number(row.qty) || 0) *
                    (Number(row.unitPrice) || 0);

                  return (
                    <Box
                      key={`${index}-${row.ingredientId || 'empty'}`}
                      sx={{
                        '&:hover': { bgcolor: '#f8fbff' },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: '1fr',
                            sm: 'minmax(190px, 1fr) 105px 140px 135px 36px',
                          },
                          gap: { xs: 1.75, sm: 1 },
                          alignItems: 'center',
                          px: { xs: 1.25, sm: 1.5 },
                          py: { xs: 1.75, sm: 1.5 },
                        }}
                      >
                        {/* DÒNG 1 (MOBILE): TÊN HÀNG */}
                        <Box minWidth={0}>
                          <Autocomplete
                            fullWidth
                            options={ingredients}
                            value={selectedIngredient}
                            onChange={(_, value) =>
                              handleSelectIngredient(index, value)
                            }
                            getOptionLabel={(option) =>
                              option.name || ''
                            }
                            isOptionEqualToValue={(option, value) =>
                              String(option.id) === String(value.id)
                            }
                            noOptionsText="Không tìm thấy hàng hóa"
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                size="small"
                                label="Tên hàng"
                                InputLabelProps={{
                                  ...params.InputLabelProps,
                                  shrink: true,
                                }}
                                placeholder="Tìm và chọn hàng hóa..."
                                sx={{
                                  ...compactFieldSx,
                                  '& .MuiOutlinedInput-notchedOutline legend': {
                                    display: 'revert',
                                  },
                                }}
                              />
                            )}
                          />
                        </Box>

                        {/* DÒNG 2 (MOBILE): SỐ LƯỢNG */}
                        <NumberField
                          label="Số lượng"
                          InputLabelProps={{ shrink: true }}
                          value={row.qty ?? ''}
                          onChange={(value) =>
                            s.updatePORow(index, 'qty', value)
                          }
                        />

                        {/* DÒNG 3 (MOBILE): ĐƠN GIÁ */}
                        <NumberField
                          label="Đơn giá"
                          InputLabelProps={{ shrink: true }}
                          value={row.unitPrice ?? ''}
                          onChange={(value) =>
                            s.updatePORow(index, 'unitPrice', value)
                          }
                        />

                        {/* DÒNG 4 (MOBILE): THÀNH TIỀN + NÚT XÓA */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            minWidth: 0,
                          }}
                        >
                          <Box
                            sx={{
                              position: 'relative',
                              flex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'flex-end',
                              minWidth: 0,
                              height: 40,
                              px: 1.5,
                              border: {
                                xs: '1px solid rgba(0, 0, 0, 0.23)',
                                sm: '1px solid #e2e8f0',
                              },
                              borderRadius: 1,
                              bgcolor: '#f8fafc',
                            }}
                          >
                            <Typography
                              component="span"
                              sx={{
                                position: 'absolute',
                                top: -9,
                                left: 10,
                                px: 0.5,
                                bgcolor: '#fff',
                                fontSize: 11,
                                lineHeight: 1.2,
                                color: 'text.secondary',
                              }}
                            >
                              Thành tiền
                            </Typography>

                            <Typography
                              fontSize={13}
                              fontWeight={700}
                              color="#334155"
                              textAlign="right"
                              whiteSpace="nowrap"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                width: '100%',
                              }}
                            >
                              {formatVND(lineTotal)}
                            </Typography>
                          </Box>

                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleRemoveRow(index)}
                            title="Xóa dòng"
                            sx={{
                              display: { xs: 'flex', sm: 'none' },
                              flexShrink: 0,
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>

                        {/* XÓA DÒNG TRÊN MÁY TÍNH */}
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveRow(index)}
                          title="Xóa dòng"
                          sx={{ display: { xs: 'none', sm: 'flex' } }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>

              <Box sx={{ p: 1.25 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={handleAddRow}
                  sx={{
                    borderStyle: 'dashed',
                    borderRadius: 1.8,
                    textTransform: 'none',
                    py: 0.8,
                    fontWeight: 600,
                  }}
                >
                  Thêm dòng
                </Button>
              </Box>
            </Paper>

            {/* THANH TOÁN */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.25, sm: 1.5 },
                border: '1px solid #e2e8f0',
                borderRadius: 2,
                bgcolor: '#fff',
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'auto minmax(150px, 1fr) minmax(150px, 1fr) auto',
                  },
                  gap: { xs: 1.25, sm: 1.5 },
                  alignItems: 'center',
                }}
              >
                {/* TIÊU ĐỀ */}
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ minHeight: 40 }}
                >
                  <PaymentsOutlined
                    fontSize="small"
                    sx={{ color: PRIMARY }}
                  />

                  <Typography fontSize={13} fontWeight={700}>
                    Thanh toán
                  </Typography>
                </Stack>

                {/* SỐ TIỀN THANH TOÁN */}
                <NumberField
                  label="Thanh toán ngay (VNĐ)"
                  value={s.newPOPayNow ?? 0}
                  onChange={(value) =>
                    s.setNewPOPayNow(value)
                  }
                />

                {/* HÌNH THỨC THANH TOÁN */}
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Hình thức"
                  value={s.newPOPayMethod || 'bank_transfer'}
                  onChange={(event) =>
                    s.setNewPOPayMethod(event.target.value)
                  }
                  sx={compactFieldSx}
                >
                  <MenuItem value="bank_transfer">
                    Chuyển khoản
                  </MenuItem>

                  <MenuItem value="cash">
                    Tiền mặt
                  </MenuItem>
                </TextField>

                {/* KÉT CA */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 1,
                    border: '1px solid #e2e8f0',
                    borderRadius: 1.8,
                    bgcolor: '#f8fafc',
                    minHeight: 40,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <FormControlLabel
                    sx={{ m: 0 }}
                    control={
                      <Checkbox
                        size="small"
                        checked={Boolean(s.newPOFromShiftCash)}
                        onChange={(event) =>
                          s.setNewPOFromShiftCash(
                            event.target.checked
                          )
                        }
                        disabled={s.newPOPayMethod !== 'cash'}
                      />
                    }
                    label={
                      <Typography fontSize={11}>
                        Trừ từ két ca
                      </Typography>
                    }
                  />
                </Box>
              </Box>
            </Paper>

            {/* TỔNG KẾT */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.5, sm: 2 },
                border: '1px solid #bfdbfe',
                borderRadius: 2,
                bgcolor: '#eff6ff',
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(3, 1fr)',
                  },
                  gap: { xs: 1.25, sm: 1.5 },
                }}
              >
                <Box>
                  <Typography fontSize={11} color="text.secondary">
                    Tổng tiền phiếu nhập
                  </Typography>

                  <Typography
                    fontSize={18}
                    fontWeight={800}
                    color={PRIMARY}
                  >
                    {formatVND(total)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    borderLeft: { sm: '1px solid #cbdff5' },
                    borderTop: {
                      xs: '1px solid #cbdff5',
                      sm: 'none',
                    },
                    pt: { xs: 1, sm: 0 },
                    pl: { sm: 1.5 },
                  }}
                >
                  <Typography fontSize={11} color="text.secondary">
                    Đã thanh toán
                  </Typography>

                  <Typography
                    fontSize={17}
                    fontWeight={700}
                    color="#15803d"
                  >
                    {formatVND(payNow)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    borderLeft: { sm: '1px solid #cbdff5' },
                    borderTop: {
                      xs: '1px solid #cbdff5',
                      sm: 'none',
                    },
                    pt: { xs: 1, sm: 0 },
                    pl: { sm: 1.5 },
                  }}
                >
                  <Typography fontSize={11} color="text.secondary">
                    Công nợ còn lại
                  </Typography>

                  <Typography
                    fontSize={18}
                    fontWeight={800}
                    color={remaining > 0 ? '#dc2626' : '#15803d'}
                  >
                    {formatVND(remaining)}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Stack>
        </DialogContent>

        {/* CHÂN MODAL */}
        <DialogActions
          sx={{
            px: { xs: 1.5, sm: 2.5 },
            py: 1.25,
            bgcolor: '#fff',
            borderTop: '1px solid #e2e8f0',
          }}
        >
          <Button
            onClick={closeModal}
            color="inherit"
            disabled={savingPO}
            sx={{
              textTransform: 'none',
              borderRadius: 1.8,
              px: 2,
            }}
          >
            Hủy
          </Button>

          <Button
            variant="contained"
            onClick={handleCreatePO}
            disabled={
              savingPO ||
              !s.newPOSupplier ||
              !suppliers.length ||
              !poItems.some(
                (item) =>
                  item.ingredientId && Number(item.qty) > 0
              )
            }
            startIcon={<Save />}
            sx={{
              px: { xs: 1.5, sm: 2.5 },
              py: 1,
              borderRadius: 1.8,
              textTransform: 'none',
              fontWeight: 700,
              boxShadow: 'none',
              bgcolor: PRIMARY,
              whiteSpace: 'nowrap',
            }}
          >
            {savingPO ? 'Đang lưu...' : 'Lưu phiếu nhập'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DIALOG THÊM NHÀ CUNG CẤP */}
      <Dialog
        open={supplierDialogOpen}
        onClose={() =>
          !savingSupplier && setSupplierDialogOpen(false)
        }
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            m: 1.5,
            width: 'calc(100% - 24px)',
          },
        }}
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700, pb: 1 }}>
          Thêm nhà cung cấp
        </DialogTitle>

        <DialogContent sx={{ pt: '12px !important' }}>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="Tên nhà cung cấp"
            placeholder="Nhập tên nhà cung cấp..."
            value={supplierName}
            onChange={(event) =>
              setSupplierName(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleCreateSupplier();
              }
            }}
            sx={compactFieldSx}
          />
        </DialogContent>

        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setSupplierDialogOpen(false)}
            disabled={savingSupplier}
            sx={{ textTransform: 'none' }}
          >
            Hủy
          </Button>

          <Button
            variant="contained"
            onClick={handleCreateSupplier}
            disabled={savingSupplier}
            sx={{ textTransform: 'none', borderRadius: 1.8 }}
          >
            {savingSupplier ? 'Đang lưu...' : 'Tạo nhà cung cấp'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DIALOG THÊM HÀNG HÓA */}
      <Dialog
        open={ingredientDialogOpen}
        onClose={() =>
          !savingIngredient && setIngredientDialogOpen(false)
        }
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            m: 1.5,
            width: 'calc(100% - 24px)',
          },
        }}
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700, pb: 1 }}>
          Thêm tên hàng mới
        </DialogTitle>

        <DialogContent sx={{ pt: '12px !important' }}>
          <Stack spacing={1.5}>
            <TextField
              autoFocus
              fullWidth
              size="small"
              label="Tên hàng hóa"
              placeholder="Ví dụ: Cà phê hạt..."
              value={ingredientName}
              onChange={(event) =>
                setIngredientName(event.target.value)
              }
              sx={compactFieldSx}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '90px minmax(0, 1fr)',
                  sm: '110px minmax(0, 1fr)',
                },
                gap: 1,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="Đơn vị"
                value={ingredientUnit}
                onChange={(event) =>
                  setIngredientUnit(event.target.value)
                }
                placeholder="kg"
                sx={compactFieldSx}
              />

              <NumberField
                label="Giá nhập mặc định"
                value={ingredientPrice}
                onChange={setIngredientPrice}
              />
            </Box>

            <Typography fontSize={11} color="text.secondary">
              Giá mặc định sẽ tự động điền vào dòng nhập. Bạn có thể
              điều chỉnh lại đơn giá trên phiếu.
            </Typography>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button
            color="inherit"
            onClick={() => setIngredientDialogOpen(false)}
            disabled={savingIngredient}
            sx={{ textTransform: 'none' }}
          >
            Hủy
          </Button>

          <Button
            variant="contained"
            onClick={handleCreateIngredient}
            disabled={savingIngredient}
            sx={{ textTransform: 'none', borderRadius: 1.8 }}
          >
            {savingIngredient ? 'Đang lưu...' : 'Thêm tên hàng'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
