import React from 'react';
import {
  Avatar,
  Box,
  Chip,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  AdminPanelSettingsRounded,
  CalendarMonthRounded,
  PersonRounded,
  ShieldRounded,
} from '@mui/icons-material';

const USER_CARD_SX = {
  p: 1.6,
  border: '1px solid #e5eaf2',
  borderRadius: 3,
  bgcolor: '#fff',
  boxShadow: '0 3px 12px rgba(30,64,110,0.035)',
};

const PASSWORD_BOX_SX = {
  mt: 1.4,
  p: 1.2,
  borderRadius: 2,
  bgcolor: '#f8fafc',
  border: '1px solid #edf1f6',
};

const getRoleStyles = (isAdmin) => ({
  avatar: {
    width: 39,
    height: 39,
    bgcolor: isAdmin ? '#dbeafe' : '#f1f5f9',
    color: isAdmin ? '#1766b1' : '#64748b',
  },
  chip: {
    height: 25,
    flexShrink: 0,
    bgcolor: isAdmin ? '#eaf3ff' : '#f1f5f9',
    color: isAdmin ? '#1766b1' : '#64748b',
    fontSize: 10,
    fontWeight: 800,
    '& .MuiChip-icon': {
      color: 'inherit',
      fontSize: 14,
    },
  },
});

export default function MobileUserCard({
  item,
  isAdminRecord,
  formatRegisterDate,
  renderPassword,
}) {
  const admin = isAdminRecord(item);
  const regDate = formatRegisterDate(
    item.createdAt || item.initializedAt || item.registeredAt
  );
  const styles = getRoleStyles(admin);
  const displayName = item.hoVaTen || item.name || 'Chưa cập nhật tên';
  const displayUsername = item.username || item.id || '—';

  return (
    <Paper elevation={0} sx={USER_CARD_SX}>
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={1}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.2}
          sx={{ minWidth: 0, flex: 1 }}
        >
          <Avatar sx={styles.avatar}>
            {admin ? <AdminPanelSettingsRounded /> : <PersonRounded />}
          </Avatar>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 900,
                color: '#172b4d',
                overflowWrap: 'anywhere',
              }}
            >
              {displayUsername}
            </Typography>

            <Typography
              sx={{
                mt: 0.2,
                fontSize: 11,
                color: '#64748b',
                overflowWrap: 'anywhere',
              }}
            >
              {displayName}
            </Typography>
          </Box>
        </Stack>

        <Chip
          size="small"
          icon={admin ? <ShieldRounded /> : <PersonRounded />}
          label={admin ? 'Admin' : 'User'}
          sx={styles.chip}
        />
      </Stack>

      <Box sx={PASSWORD_BOX_SX}>
        <Typography
          sx={{
            mb: 0.7,
            fontSize: 10,
            color: '#64748b',
            fontWeight: 800,
          }}
        >
          MẬT KHẨU
        </Typography>

        {renderPassword(item)}
      </Box>

      <Stack direction="row" alignItems="center" spacing={0.7} sx={{ mt: 1.2 }}>
        <CalendarMonthRounded sx={{ fontSize: 14, color: '#94a3b8' }} />

        <Typography sx={{ fontSize: 10, color: '#64748b' }}>
          Ngày đăng ký:
        </Typography>

        <Typography
          sx={{
            fontSize: 10,
            fontWeight: 700,
            color: '#334155',
          }}
        >
          {regDate}
        </Typography>
      </Stack>

      <Typography
        sx={{
          mt: 0.7,
          fontSize: 10,
          color: '#94a3b8',
          overflowWrap: 'anywhere',
        }}
      >
        ID: {item.id || '—'}
      </Typography>
    </Paper>
  );
}