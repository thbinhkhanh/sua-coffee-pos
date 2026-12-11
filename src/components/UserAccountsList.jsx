import React from 'react';
import {
  Box,
  Chip,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { SearchRounded } from '@mui/icons-material';

const WRAPPER_SX = {
  mt: 2,
  border: '1px solid #e5eaf2',
  borderRadius: 3,
  overflow: 'hidden',
  bgcolor: '#fff',
};

const HEADER_SX = {
  px: { xs: 1.5, sm: 2.2 },
  py: 1.75,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1,
  borderBottom: '1px solid #e5eaf2',
};

const COUNT_CHIP_SX = {
  flexShrink: 0,
  height: 28,
  px: 0.5,
  bgcolor: '#eaf3ff',
  color: '#1766b1',
  fontWeight: 800,
  fontSize: 12.5,
};

const LOADING_BOX_SX = {
  py: 6,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
};

const EMPTY_BOX_SX = {
  py: 6,
  px: 2,
  textAlign: 'center',
};

const EMPTY_ICON_BOX_SX = {
  width: 52,
  height: 52,
  mx: 'auto',
  mb: 1.2,
  borderRadius: 3,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: '#f1f5f9',
  color: '#94a3b8',
};

const MOBILE_LIST_SX = {
  display: { xs: 'flex', md: 'none' },
  p: 1.2,
  bgcolor: '#f8fafc',
};

const DESKTOP_TABLE_CONTAINER_SX = {
  display: { xs: 'none', md: 'block' },
  width: '100%',
  overflowX: 'auto',
};

const DESKTOP_TABLE_SX = {
  minWidth: 780,
  '& th': {
    bgcolor: '#f8fafc',
    color: '#64748b',
    fontSize: 12.5,
    fontWeight: 900,
    letterSpacing: 0.4,
    whiteSpace: 'nowrap',
    py: 1.6,
    borderColor: '#e5eaf2',
  },
  '& td': {
    py: 1.6,
    borderColor: '#edf1f6',
    fontSize: 14,
  },
  '& tbody tr:hover': {
    bgcolor: '#f8fbff',
  },
};

const getDesktopRoleChipSx = (isAdmin) => ({
  height: 26,
  bgcolor: isAdmin ? '#eaf3ff' : '#f1f5f9',
  color: isAdmin ? '#1766b1' : '#64748b',
  fontSize: 12,
  fontWeight: 900,
});

export default function UserAccountsList({
  loading,
  totalUsersCount,
  filteredUsers,
  isAdminRecord,
  formatRegisterDate,
  renderMobileUser,
  renderPassword,
}) {
  const showInitialLoading = loading && totalUsersCount === 0;

  return (
    <Box sx={WRAPPER_SX}>
      {/* Tiêu đề danh sách */}
      <Box sx={HEADER_SX}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: 16.5, sm: 19 },
              fontWeight: 900,
              color: '#172b4d',
            }}
          >
            Danh sách tài khoản
          </Typography>

          <Typography
            sx={{
              mt: 0.35,
              fontSize: 13,
              color: '#94a3b8',
            }}
          >
            Dữ liệu từ collection USERS
          </Typography>
        </Box>

        <Chip
          size="small"
          label={`${filteredUsers.length} tài khoản`}
          sx={COUNT_CHIP_SX}
        />
      </Box>

      {/* Trạng thái tải */}
      {showInitialLoading ? (
        <Box sx={LOADING_BOX_SX}>
          <CircularProgress size={28} />

          <Typography sx={{ fontSize: 14, color: '#64748b' }}>
            Đang tải danh sách tài khoản...
          </Typography>
        </Box>
      ) : filteredUsers.length === 0 ? (
        <Box sx={EMPTY_BOX_SX}>
          <Box sx={EMPTY_ICON_BOX_SX}>
            <SearchRounded sx={{ fontSize: 27 }} />
          </Box>

          <Typography
            sx={{
              fontSize: 15.5,
              fontWeight: 800,
              color: '#475569',
            }}
          >
            Không tìm thấy tài khoản
          </Typography>

          <Typography
            sx={{
              mt: 0.5,
              fontSize: 13.5,
              color: '#94a3b8',
            }}
          >
            Thử thay đổi từ khóa hoặc bộ lọc.
          </Typography>
        </Box>
      ) : (
        <>
          {/* MOBILE */}
          <Stack spacing={1.2} sx={MOBILE_LIST_SX}>
            {filteredUsers.map(renderMobileUser)}
          </Stack>

          {/* DESKTOP */}
          <TableContainer sx={DESKTOP_TABLE_CONTAINER_SX}>
            <Table size="small" sx={DESKTOP_TABLE_SX}>
              <TableHead>
                <TableRow>
                  <TableCell>TÀI KHOẢN</TableCell>
                  <TableCell>HỌ VÀ TÊN</TableCell>
                  <TableCell>VAI TRÒ</TableCell>
                  <TableCell>MẬT KHẨU</TableCell>
                  <TableCell>NGÀY ĐĂNG KÝ</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {filteredUsers.map((item, idx) => {
                  const rowKey = item.id || item.username || idx;
                  const admin = isAdminRecord(item);
                  const regDate = formatRegisterDate(
                    item.createdAt ||
                      item.initializedAt ||
                      item.registeredAt
                  );

                  return (
                    <TableRow key={rowKey}>
                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 14.5,
                            fontWeight: 900,
                            color: '#172b4d',
                          }}
                        >
                          {item.username || item.id || '—'}
                        </Typography>

                        <Typography
                          sx={{
                            mt: 0.3,
                            fontSize: 12.5,
                            color: '#94a3b8',
                          }}
                        >
                          ID: {item.id || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{
                            fontSize: 14.5,
                            fontWeight: 600,
                            color: '#334155',
                          }}
                        >
                          {item.hoVaTen || item.name || '—'}
                        </Typography>

                        <Typography
                          sx={{
                            mt: 0.3,
                            fontSize: 12.5,
                            color: '#94a3b8',
                          }}
                        >
                          {item.role || '—'} · {item.status || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={admin ? 'ADMIN' : 'USER'}
                          sx={getDesktopRoleChipSx(admin)}
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 230 }}>
                        {renderPassword(item, rowKey)}
                      </TableCell>

                      <TableCell
                        sx={{
                          whiteSpace: 'nowrap',
                          color: '#64748b',
                          fontSize: 13.5,
                        }}
                      >
                        {regDate}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
}