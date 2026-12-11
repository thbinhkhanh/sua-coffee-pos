import React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  CheckRounded,
  CloseRounded,
  DeleteOutlineRounded,
  PersonRounded,
  Storage,
  WarningAmberRounded,
} from '@mui/icons-material';

const CHIP_WRAP_BOX_SX = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 0.7,
  width: '100%',
  maxWidth: '100%',
};

const getCollectionChipSx = (isDelete) => ({
  height: 25,
  maxWidth: '100%',
  borderRadius: 1.5,
  bgcolor: '#fff',
  color: isDelete ? '#dc2626' : '#047857',
  border: isDelete ? '1px solid #fecaca' : '1px solid #a7f3d0',
  fontSize: 10,
  fontWeight: 700,
  '& .MuiChip-label': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
});

export default function ResetAccountDataDialog({
  open,
  username,
  dataCollections = [],
  keepCollections = [],
  confirmText,
  onConfirmTextChange,
  resetting = false,
  onClose,
  onConfirm,
}) {
  const isConfirmed =
    Boolean(String(username || '').trim()) &&
    String(confirmText || '').trim().toUpperCase() === 'RESET';

  const handleRequestClose = () => {
    if (resetting) return;
    onClose?.();
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={handleRequestClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: 3, sm: 4 },
          overflow: 'hidden',
          mx: 1.5,
          width: 'auto',
          maxWidth: { xs: 'calc(100% - 24px)', sm: 600 },
          boxSizing: 'border-box',
        },
      }}
    >
      {/* Header Dialog */}
      <Box
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          bgcolor: '#fff1f2',
          borderBottom: '1px solid #ffe4e6',
        }}
      >
        <Box
          sx={{
            width: 43,
            height: 43,
            flexShrink: 0,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#fee2e2',
            color: '#dc2626',
          }}
        >
          <WarningAmberRounded sx={{ fontSize: 25 }} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 900,
              color: '#b91c1c',
            }}
          >
            Reset dữ liệu tài khoản
          </Typography>

          <Typography
            sx={{
              mt: 0.3,
              fontSize: 11,
              color: '#dc2626',
            }}
          >
            Thao tác này không thể hoàn tác.
          </Typography>
        </Box>

        <IconButton
          size="small"
          disabled={resetting}
          onClick={handleRequestClose}
          sx={{
            color: '#64748b',
            '&:hover': {
              bgcolor: '#fff',
              color: '#dc2626',
            },
          }}
        >
          <CloseRounded />
        </IconButton>
      </Box>

      <DialogContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          overflowX: 'hidden',
        }}
      >
        {/* Tài khoản được Reset */}
        <Typography
          sx={{
            fontSize: 12,
            color: '#475569',
          }}
        >
          Bạn đang chuẩn bị xóa dữ liệu của tài khoản:
        </Typography>

        <Box
          sx={{
            mt: 0.8,
            px: 1.5,
            py: 1.2,
            borderRadius: 2,
            bgcolor: '#f1f5f9',
            border: '1px solid #e2e8f0',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <PersonRounded sx={{ fontSize: 19, color: '#1766b1' }} />

            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 900,
                color: '#172b4d',
                overflowWrap: 'anywhere',
              }}
            >
              {username || 'Không xác định'}
            </Typography>
          </Stack>
        </Box>

        {/* Collection sẽ xóa & giữ nguyên */}
        <Box
          sx={{
            mt: 2,
            p: 1.5,
            border: '1px solid #e5eaf2',
            borderRadius: 2.5,
            bgcolor: '#f8fafc',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.8}
            sx={{ mb: 1.2 }}
          >
            <DeleteOutlineRounded sx={{ color: '#dc2626', fontSize: 19 }} />

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 900,
                color: '#334155',
              }}
            >
              Các dữ liệu sẽ bị xóa
            </Typography>
          </Stack>

          <Box sx={CHIP_WRAP_BOX_SX}>
            {dataCollections.map((name) => (
              <Chip
                key={name}
                size="small"
                label={name}
                sx={getCollectionChipSx(true)}
              />
            ))}
          </Box>

          <Divider sx={{ my: 1.5 }} />

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.8}
            sx={{ mb: 1.2 }}
          >
            <CheckRounded sx={{ color: '#059669', fontSize: 19 }} />

            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 900,
                color: '#047857',
              }}
            >
              Các dữ liệu được giữ nguyên
            </Typography>
          </Stack>

          <Box sx={CHIP_WRAP_BOX_SX}>
            {keepCollections.map((name) => (
              <Chip
                key={name}
                size="small"
                label={name}
                sx={getCollectionChipSx(false)}
              />
            ))}
          </Box>
        </Box>

        {/* Lưu ý */}
        <Alert
          severity="warning"
          icon={<Storage />}
          sx={{
            mt: 1.8,
            borderRadius: 2,
            fontSize: 11,
            alignItems: 'center',
            '& .MuiAlert-message': {
              lineHeight: 1.6,
            },
          }}
        >
          Hồ sơ tài khoản và bốn collection được giữ lại sẽ không bị xóa.
        </Alert>

        {/* Nhập RESET */}
        <Box sx={{ mt: 2 }}>
          <Typography
            component="label"
            htmlFor="reset-confirm-input"
            sx={{
              display: 'block',
              mb: 0.8,
              fontSize: 12,
              fontWeight: 800,
              color: '#334155',
            }}
          >
            Nhập{' '}
            <Box
              component="span"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 900,
                color: '#dc2626',
              }}
            >
              RESET
            </Box>{' '}
            để xác nhận
          </Typography>

          <TextField
            id="reset-confirm-input"
            fullWidth
            size="small"
            value={confirmText}
            onChange={(event) => onConfirmTextChange?.(event.target.value)}
            disabled={resetting}
            placeholder="Nhập RESET để xác nhận"
            autoComplete="off"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                fontSize: 13,
                fontWeight: 700,
                '& fieldset': {
                  borderColor: '#cbd5e1',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#dc2626',
                },
              },
            }}
          />
        </Box>
      </DialogContent>

      {/* Nút Dialog */}
      <DialogActions
        sx={{
          px: { xs: 2, sm: 2.5 },
          pb: 2,
          pt: 0.5,
          gap: 0.8,
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          disabled={resetting}
          onClick={handleRequestClose}
          sx={{
            minHeight: 40,
            borderRadius: 2,
            borderColor: '#e2e8f0',
            color: '#475569',
            fontSize: 12,
            fontWeight: 800,
            textTransform: 'none',
            '&:hover': {
              borderColor: '#cbd5e1',
              bgcolor: '#f8fafc',
            },
          }}
        >
          Hủy
        </Button>

        <Button
          fullWidth
          variant="contained"
          color="error"
          disabled={resetting || !isConfirmed}
          onClick={onConfirm}
          startIcon={
            resetting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <DeleteOutlineRounded />
            )
          }
          sx={{
            minHeight: 40,
            borderRadius: 2,
            fontSize: 12,
            fontWeight: 900,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              bgcolor: '#b91c1c',
              boxShadow: 'none',
            },
          }}
        >
          {resetting ? 'Đang Reset...' : 'Xác nhận Reset'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}