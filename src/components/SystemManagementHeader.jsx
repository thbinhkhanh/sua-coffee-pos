import React from 'react';
import {
  Box,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CloseRounded,
  ManageAccountsRounded,
  RefreshRounded,
  RestartAltRounded,
} from '@mui/icons-material';

const HEADER_BANNER_SX = {
  position: 'relative',
  overflow: 'hidden',
  borderRadius: 2.5,
  color: '#fff',
  background:
    'linear-gradient(120deg, #102b57 0%, #1555a5 52%, #287de0 100%)',
};

const TOP_DECOR_CIRCLE_SX = {
  position: 'absolute',
  width: 210,
  height: 210,
  borderRadius: '50%',
  right: -65,
  top: -125,
  bgcolor: 'rgba(255,255,255,0.09)',
};

const BOTTOM_DECOR_CIRCLE_SX = {
  position: 'absolute',
  width: 150,
  height: 150,
  borderRadius: '50%',
  right: 85,
  bottom: -115,
  bgcolor: 'rgba(255,255,255,0.07)',
};

const HEADER_CONTENT_SX = {
  position: 'relative',
  zIndex: 1,
  px: { xs: 1.5, sm: 2.5 },
  py: { xs: 1.1, sm: 1.45 },
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.5,
};

const ICON_BADGE_SX = {
  width: { xs: 36, sm: 44 },
  height: { xs: 36, sm: 44 },
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 2.2,
  bgcolor: 'rgba(255,255,255,0.16)',
  border: '1px solid rgba(255,255,255,0.25)',
  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
  '& svg': {
    fontSize: { xs: 20, sm: 25 },
  },
};

const TITLE_SX = {
  fontSize: {
    xs: 14.5,
    sm: 19,
    md: 20,
  },
  fontWeight: 900,
  lineHeight: 1.2,
  letterSpacing: 0.2,
};

const SUBTITLE_SX = {
  mt: 0.2,
  fontSize: { xs: 10, sm: 12 },
  lineHeight: 1.3,
  color: 'rgba(255,255,255,0.82)',
};

const RESET_BUTTON_SX = {
  minWidth: 0,
  height: { xs: 32, sm: 35 },
  px: { xs: 0.9, sm: 1.4 },
  borderRadius: 2,
  color: '#fff',
  bgcolor: 'rgba(255,255,255,0.17)',
  border: '1px solid rgba(255,255,255,0.3)',
  boxShadow: 'none',
  fontSize: { xs: 11, sm: 12.5 },
  fontWeight: 800,
  textTransform: 'none',
  '& .MuiButton-startIcon': {
    mr: { xs: 0.4, sm: 0.6 },
  },
  '&:hover': {
    bgcolor: 'rgba(255,255,255,0.27)',
    boxShadow: 'none',
  },
};

const ACTION_ICON_BUTTON_SX = {
  width: { xs: 32, sm: 35 },
  height: { xs: 32, sm: 35 },
  color: '#fff',
  bgcolor: 'rgba(255,255,255,0.16)',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: 2,
  '&:hover': {
    bgcolor: 'rgba(255,255,255,0.28)',
  },
};

export default function SystemManagementHeader({
  username,
  loading,
  resetting,
  onOpenResetDialog,
  onRefresh,
  onClosePage,
}) {
  return (
    <Box sx={HEADER_BANNER_SX}>
      {/* Họa tiết trang trí */}
      <Box sx={TOP_DECOR_CIRCLE_SX} />
      <Box sx={BOTTOM_DECOR_CIRCLE_SX} />

      <Box sx={HEADER_CONTENT_SX}>
        {/* Tiêu đề */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={{ xs: 1, sm: 1.5 }}
          sx={{ minWidth: 0 }}
        >
          <Box sx={ICON_BADGE_SX}>
            <ManageAccountsRounded />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography sx={TITLE_SX}>QUẢN LÝ HỆ THỐNG</Typography>

            <Typography sx={SUBTITLE_SX}>
              Quản lý tài khoản và dữ liệu người dùng
            </Typography>
          </Box>
        </Stack>

        {/* Các nút thao tác */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.65}
          sx={{ flexShrink: 0 }}
        >
          <Tooltip title="Reset dữ liệu tài khoản đang đăng nhập">
            <span>
              <Button
                variant="contained"
                onClick={onOpenResetDialog}
                disabled={resetting || !username}
                startIcon={<RestartAltRounded sx={{ fontSize: 17 }} />}
                sx={RESET_BUTTON_SX}
              >
                Reset
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Làm mới danh sách">
            <span>
              <IconButton
                onClick={onRefresh}
                disabled={loading}
                sx={ACTION_ICON_BUTTON_SX}
              >
                <RefreshRounded
                  sx={{
                    fontSize: 18,
                    animation: loading
                      ? 'systemSpin 1s linear infinite'
                      : 'none',
                    '@keyframes systemSpin': {
                      from: { transform: 'rotate(0deg)' },
                      to: { transform: 'rotate(360deg)' },
                    },
                  }}
                />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Đóng trang">
            <IconButton
              onClick={onClosePage}
              sx={ACTION_ICON_BUTTON_SX}
            >
              <CloseRounded sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Box>
  );
}