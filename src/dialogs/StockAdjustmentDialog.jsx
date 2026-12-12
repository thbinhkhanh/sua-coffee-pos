import React from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Assignment,
  Close,
  Save,
  TrendingDown,
  TrendingUp,
  WarningAmber,
} from '@mui/icons-material';

const PRIMARY = '#1766b1';

const defaultFormatNumber = (value) => {
  if (value === '' || value === null || value === undefined) return '0';
  const num = Number(value);
  return Number.isFinite(num) ? num.toLocaleString('vi-VN') : '0';
};

export default function StockAdjustmentDialog({
  ingredient,
  onClose,
  onSubmit,
  adjustmentType = 'increase',
  onChangeType,
  adjustmentQty = '',
  onChangeQty,
  adjustmentReason = '',
  onChangeReason,
  formatNumber = defaultFormatNumber,
  submitting = false,
}) {
  const open = Boolean(ingredient);
  const isDecrease = adjustmentType === 'decrease';

  const handleClose = () => {
    if (submitting) return;
    onClose?.();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: 2.5,
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle sx={{ px: 2, py: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 1.5,
              bgcolor: '#eff6ff',
              color: PRIMARY,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Assignment sx={{ fontSize: 18 }} />
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography fontSize={14} fontWeight={700}>
              Điều chỉnh tồn kho
            </Typography>
            <Typography fontSize={10.5} color="text.secondary">
              Cập nhật số lượng nguyên liệu
            </Typography>
          </Box>

          <IconButton
            size="small"
            onClick={handleClose}
            disabled={submitting}
            sx={{ color: '#94a3b8' }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider sx={{ borderColor: '#f1f5f9' }} />

      <Box component="form" onSubmit={onSubmit}>
        <DialogContent sx={{ p: 2 }}>
          {ingredient && (
            <Stack spacing={1.75}>
              <Paper
                variant="outlined"
                sx={{
                  p: 1.25,
                  borderRadius: 1.5,
                  bgcolor: '#f8fafc',
                  borderColor: '#e2e8f0',
                }}
              >
                <Typography fontSize={10.5} color="text.secondary">
                  Nguyên liệu
                </Typography>

                <Typography fontSize={13} fontWeight={700} color="#1e293b">
                  {ingredient.name}
                </Typography>

                <Divider sx={{ my: 1, borderColor: '#e2e8f0' }} />

                <Stack direction="row" justifyContent="space-between">
                  <Typography fontSize={11} color="text.secondary">
                    Tồn hiện tại
                  </Typography>
                  <Typography fontSize={12} fontWeight={700} color={PRIMARY}>
                    {formatNumber(ingredient.quantity)} {ingredient.unit}
                  </Typography>
                </Stack>
              </Paper>

              <Box>
                <Typography
                  fontSize={11}
                  fontWeight={600}
                  color="#475569"
                  sx={{ mb: 0.75 }}
                >
                  Loại điều chỉnh
                </Typography>

                <Stack direction="row" spacing={1}>
                  <Button
                    fullWidth
                    type="button"
                    variant={!isDecrease ? 'contained' : 'outlined'}
                    onClick={() => onChangeType?.('increase')}
                    startIcon={<TrendingUp />}
                    sx={{
                      py: 1,
                      fontSize: 11.5,
                      textTransform: 'none',
                      boxShadow: 'none',
                      borderColor: !isDecrease ? '#059669' : '#e2e8f0',
                      bgcolor: !isDecrease ? '#059669' : '#fff',
                      color: !isDecrease ? '#fff' : '#64748b',
                      '&:hover': {
                        bgcolor: !isDecrease ? '#047857' : '#f8fafc',
                        borderColor: '#059669',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    Tăng tồn kho
                  </Button>

                  <Button
                    fullWidth
                    type="button"
                    variant={isDecrease ? 'contained' : 'outlined'}
                    onClick={() => onChangeType?.('decrease')}
                    startIcon={<TrendingDown />}
                    sx={{
                      py: 1,
                      fontSize: 11.5,
                      textTransform: 'none',
                      boxShadow: 'none',
                      borderColor: isDecrease ? '#e11d48' : '#e2e8f0',
                      bgcolor: isDecrease ? '#e11d48' : '#fff',
                      color: isDecrease ? '#fff' : '#64748b',
                      '&:hover': {
                        bgcolor: isDecrease ? '#be123c' : '#f8fafc',
                        borderColor: '#e11d48',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    Giảm tồn kho
                  </Button>
                </Stack>
              </Box>

              <TextField
                fullWidth
                size="small"
                label={`Số lượng (${ingredient.unit || ''})`}
                type="number"
                required
                value={adjustmentQty}
                onChange={(e) => onChangeQty?.(e.target.value)}
                inputProps={{
                  min: 0.001,
                  step: 0.001,
                }}
                placeholder="Nhập số lượng"
              />

              <TextField
                fullWidth
                size="small"
                label="Lý do điều chỉnh"
                required
                multiline
                rows={2}
                value={adjustmentReason}
                onChange={(e) => onChangeReason?.(e.target.value)}
                placeholder="Nhập lý do điều chỉnh..."
              />

              {isDecrease && (
                <Alert
                  severity="warning"
                  icon={<WarningAmber fontSize="small" />}
                  sx={{
                    py: 0,
                    fontSize: 11,
                    borderRadius: 1.5,
                    '& .MuiAlert-message': {
                      py: 0.75,
                    },
                  }}
                >
                  Kiểm tra số lượng tồn trước khi xác nhận giảm kho.
                </Alert>
              )}
            </Stack>
          )}
        </DialogContent>

        <Divider sx={{ borderColor: '#f1f5f9' }} />

        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: '#f8fafc' }}>
          <Button
            onClick={handleClose}
            disabled={submitting}
            variant="outlined"
            color="inherit"
            size="small"
            sx={{
              px: 2,
              textTransform: 'none',
              fontSize: 12,
              borderColor: '#e2e8f0',
              color: '#64748b',
            }}
          >
            Hủy
          </Button>

          <Button
            type="submit"
            disabled={submitting}
            variant="contained"
            size="small"
            startIcon={<Save />}
            sx={{
              px: 1.75,
              bgcolor: isDecrease ? '#e11d48' : PRIMARY,
              textTransform: 'none',
              fontSize: 12,
              boxShadow: 'none',
              '&:hover': {
                bgcolor: isDecrease ? '#be123c' : '#123b70',
                boxShadow: 'none',
              },
            }}
          >
            {submitting ? 'Đang lưu...' : 'Xác nhận điều chỉnh'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}