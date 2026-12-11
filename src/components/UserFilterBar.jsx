import React from 'react';
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import {
  CloseRounded,
  SearchRounded,
} from '@mui/icons-material';

const CONTAINER_SX = {
  mt: 2,
  p: { xs: 1.5, sm: 2 },
  borderRadius: 3,
  border: '1px solid #e5eaf2',
  bgcolor: '#fff',
};

const SEARCH_FIELD_SX = {
  minWidth: 0,
  '& .MuiOutlinedInput-root': {
    borderRadius: 2.2,
    bgcolor: '#f8fafc',
    fontSize: 14.5,
    '& fieldset': {
      borderColor: '#e2e8f0',
    },
    '&:hover fieldset': {
      borderColor: '#93c5fd',
    },
    '&.Mui-focused': {
      bgcolor: '#fff',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#1766b1',
    },
  },
};

const ROLE_TABS_SX = {
  minHeight: 42,
  flexShrink: 0,
  width: { xs: '100%', sm: 280 },
  bgcolor: '#f1f5f9',
  borderRadius: 2.2,
  p: 0.4,
  '& .MuiTabs-indicator': {
    display: 'none',
  },
  '& .MuiTab-root': {
    minHeight: 34,
    minWidth: 0,
    px: 1.4,
    py: 0.6,
    borderRadius: 1.7,
    fontSize: 13.5,
    fontWeight: 800,
    color: '#64748b',
    textTransform: 'none',
  },
  '& .Mui-selected': {
    color: '#1766b1 !important',
    bgcolor: '#fff',
    boxShadow: '0 1px 4px rgba(15,23,42,0.1)',
  },
};

const CLEAR_FILTER_BTN_SX = {
  minWidth: 0,
  px: 1.2,
  fontSize: 12.5,
  fontWeight: 800,
  textTransform: 'none',
  color: '#1766b1',
};

export default function UserFilterBar({
  searchTerm,
  roleFilter,
  filteredCount,
  onSearchChange,
  onRoleFilterChange,
  onClearFilters,
}) {
  const hasActiveFilter = Boolean(searchTerm) || roleFilter !== 'all';

  return (
    <Box sx={CONTAINER_SX}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
      >
        <TextField
          fullWidth
          size="small"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Tìm tài khoản, họ tên, vai trò..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded sx={{ fontSize: 21, color: '#94a3b8' }} />
              </InputAdornment>
            ),
            endAdornment: searchTerm ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => onSearchChange('')}
                >
                  <CloseRounded sx={{ fontSize: 18 }} />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
          sx={SEARCH_FIELD_SX}
        />

        <Tabs
          value={roleFilter}
          onChange={(_, value) => onRoleFilterChange(value)}
          variant="fullWidth"
          sx={ROLE_TABS_SX}
        >
          <Tab value="all" label="Tất cả" />
          <Tab value="admin" label="Admin" />
          <Tab value="user" label="User" />
        </Tabs>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mt: 1.2 }}
      >
        <Typography sx={{ fontSize: 13.5, color: '#64748b' }}>
          Đang hiển thị{' '}
          <Box
            component="strong"
            sx={{ color: '#172b4d', fontWeight: 900 }}
          >
            {filteredCount}
          </Box>{' '}
          kết quả
        </Typography>

        {hasActiveFilter && (
          <Button
            size="small"
            onClick={onClearFilters}
            sx={CLEAR_FILTER_BTN_SX}
          >
            Xóa bộ lọc
          </Button>
        )}
      </Stack>
    </Box>
  );
}