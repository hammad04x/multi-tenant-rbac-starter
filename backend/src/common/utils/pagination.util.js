export const getPagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const pageNo = Math.max(1, parseInt(query.page, 10) || 1);
  const pageSize = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (pageNo - 1) * pageSize;

  return { pageNo, pageSize, skip, take: pageSize };
};

export const buildPaginationMeta = (totalItems, pageNo, pageSize) => ({
  totalItems,
  pageNo,
  pageSize,
  totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
});
