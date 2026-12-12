import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Typography,
} from '@mui/material';
import { Delete } from '@mui/icons-material';

export default function ConfirmDeleteDialog_NL({
  target,
  onClose,
  onConfirm,
  loading = false,
}) {
  const open = Boolean(target);

  const handleClose = () => {
    if (loading) return;
    onClose?.();
  };

  const typeLabel =
    target?.type === 'ingredient' ? 'nguyên liệu' : 'nhà cung cấp';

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
      <DialogContent sx={{ p: 2.5, textAlign: 'center' }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            mx: 'auto',
            mb: 1.5,
            borderRadius: 2,
            bgcolor: '#fff1f2',
            color: '#e11d48',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Delete sx={{ fontSize: 27 }} />
        </Box>

        <Typography fontSize={15} fontWeight={700} color="#1e293b">
          Xác nhận xóa dữ liệu
        </Typography>

        <Typography
          fontSize={12}
          color="text.secondary"
          sx={{ mt: 1, lineHeight: 1.6 }}
        >
          Bạn có chắc chắn muốn xóa {typeLabel} này không?
        </Typography>

        {target && (
          <Box
            sx={{
              mt: 1.5,
              p: 1.25,
              borderRadius: 1.5,
              bgcolor: '#fff1f2',
              border: '1px solid #ffe4e6',
            }}
          >
            <Typography
              fontSize={12}
              fontWeight={700}
              color="#be123c"
              sx={{ overflowWrap: 'anywhere' }}
            >
              {target.item?.name}
            </Typography>
          </Box>
        )}

        <Typography fontSize={10.5} color="text.disabled" sx={{ mt: 1.5 }}>
          Dữ liệu sẽ bị xóa khỏi danh sách và Firestore.
        </Typography>
      </DialogContent>

      <Divider sx={{ borderColor: '#f1f5f9' }} />

      <DialogActions sx={{ px: 2, py: 1.25, bgcolor: '#f8fafc' }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          variant="outlined"
          color="inherit"
          size="small"
          sx={{
            flex: 1,
            textTransform: 'none',
            fontSize: 12,
            borderColor: '#e2e8f0',
            color: '#64748b',
          }}
        >
          Hủy
        </Button>

        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          color="error"
          size="small"
          startIcon={<Delete />}
          sx={{
            flex: 1,
            textTransform: 'none',
            fontSize: 12,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          }}
        >
          {loading ? 'Đang xóa...' : 'Xóa dữ liệu'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}