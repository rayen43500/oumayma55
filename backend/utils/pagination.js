export const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  const sort = query.sort || '-createdAt';
  return { page, limit, skip, sort };
};

export const paginatedResponse = (data, total, { page, limit }) => ({
  success: true,
  data,
  pagination: {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit) || 1,
  },
});

export const buildSearchFilter = (search, fields) => {
  if (!search) return {};
  return {
    $or: fields.map((f) => ({ [f]: new RegExp(search, 'i') })),
  };
};
