import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  useCategories,
  useCoupons,
  useProducts,
  useDocumentTitle,
  useOrders,
  useNotifications,
} from '../../hooks';
import { formatCurrency, formatDateTime, slugify } from '../../utils/format';
import { StatusBadge } from '../../components/common/StatusBadge';

function localTime(date) {
  if (!date) return '';
  const d = new Date(date);
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function Directory({ kind }) {
  const catalog = useCategories(),
    marketing = useCoupons();
  const { products } = useProducts();
  const { categories } = catalog;
  const [draft, setDraft] = useState(null);
  const [query, setQuery] = useState('');
  const title = kind[0].toUpperCase() + kind.slice(1);
  useDocumentTitle(title + ' — ShopVerse');
  const banner = kind === 'banners',
    promo = kind === 'promotions',
    sub = kind === 'subcategories';
  const campaign = banner || promo;
  const rows = campaign ? marketing[kind] : catalog[kind];
  const [field, save] = {
    categories: ['categoryId', catalog.saveCategory],
    brands: ['brandId', catalog.saveBrand],
    sellers: ['sellerId', catalog.saveSeller],
    subcategories: ['subcategoryId', catalog.saveSubcategory],
    banners: [null, marketing.saveBanner],
    promotions: [null, marketing.savePromotion],
  }[kind];
  const related = (row) => products.filter((p) => field && p[field] === row.id);
  function edit(row) {
    setDraft({ ...row, startDate: localTime(row.startDate), endDate: localTime(row.endDate) });
  }
  function submit(e) {
    e.preventDefault();
    const row = { ...draft };
    const key = campaign ? 'title' : 'name';
    row[key] = row[key]?.trim();
    if (!row[key]) return toast.error('Enter a name or title.');
    if (campaign) {
      if (!/^\/(?![/\\])/.test(row.targetLink)) return toast.error('Use a store path starting with /');
      if (banner && !/^(\/[^/]|https:\/\/)/.test(row.image))
        return toast.error('Use a local image path or HTTPS URL.');
      if (row.startDate && row.endDate && row.startDate >= row.endDate)
        return toast.error('End must be after start.');
      for (const k of ['startDate', 'endDate']) row[k] = row[k] ? new Date(row[k]).toISOString() : null;
      if (promo && !row.productIds?.length) return toast.error('Select at least one product.');
    } else {
      if (
        rows.some(
          (r) =>
            r.id !== row.id &&
            (!sub || r.categoryId === row.categoryId) &&
            slugify(r.name) === slugify(row.name),
        )
      )
        return toast.error('Name already in use.');
      if (sub && row.id && related(row).some((p) => p.categoryId !== row.categoryId))
        return toast.error('Reassign linked products first.');
    }
    save(row);
    setDraft(null);
    setQuery('');
    toast.success('Changes saved');
  }
  const bind = (k) => ({
    value: draft?.[k] ?? '',
    onChange: (e) => setDraft({ ...draft, [k]: e.target.value }),
  });
  const input = (k, label, type = 'text', attrs = {}) => (
    <label className="col-md-6 small fw-semibold">
      {label}
      <input className="form-control mt-1" type={type} {...attrs} {...bind(k)} />
    </label>
  );
  const filtered = rows.filter((row) =>
    [row.id, row.name, row.title].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="nc-card p-4">
      <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
        <h1 className="h4 fw-bold">{title}</h1>
        <button
          className="btn btn-primary"
          onClick={() =>
            edit({
              isActive: true,
              categoryId: categories[0]?.id,
              rating: 4.5,
              displayOrder: rows.length + 1,
              type: 'flash_sale',
              targetLink: '/flash-sale',
              ctaText: 'Shop now',
              productIds: [],
            })
          }
        >
          Add new
        </button>
      </div>
      {draft && (
        <form className="row g-3 bg-light p-3 mb-4 rounded" onSubmit={submit}>
          <h2 className="h6 fw-bold">{draft.id ? 'Edit ' + draft.id : 'New entry'}</h2>
          {campaign ? (
            <>
              {input('title', 'Title', 'text', { required: true })}
              {input('targetLink', 'Store link', 'text', { required: true })}
              {input('startDate', 'Starts (local time)', 'datetime-local')}
              {input('endDate', 'Ends (local time)', 'datetime-local', { required: promo })}
              {banner ? (
                <>
                  {input('image', 'Image path or HTTPS URL', 'text', { required: true })}
                  {input('displayOrder', 'Display order', 'number', { min: 1, required: true })}
                  {input('ctaText', 'Button text', 'text', { required: true })}
                  {input('subtitle', 'Subtitle')}
                  {input('kicker', 'Heading label')}
                  {input('badgeText', 'Badge')}
                </>
              ) : (
                <>
                  <label className="col-md-6">
                    Campaign type
                    <select className="form-select" {...bind('type')}>
                      <option value="flash_sale">Flash sale</option>
                      <option value="seasonal">Seasonal</option>
                      <option value="category_campaign">Featured collection</option>
                    </select>
                  </label>
                  {input('discountBadge', 'Offer label')}
                  {input('description', 'Description')}
                  <label>
                    Products · Ctrl or Cmd to select multiple
                    <select
                      className="form-select"
                      multiple
                      size={6}
                      value={draft.productIds || []}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          productIds: Array.from(e.target.selectedOptions, (o) => o.value),
                        })
                      }
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.id} · {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <small>
                    Campaigns feature products at their current prices. The first active flash sale gets
                    the countdown.
                  </small>
                </>
              )}
            </>
          ) : (
            <>
              {input('name', 'Name', 'text', { required: true })}
              {sub ? (
                <label className="col-md-6">
                  Category
                  <select className="form-select" {...bind('categoryId')}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                input('description', 'Description')
              )}
              {kind === 'sellers' &&
                input('rating', 'Seller rating', 'number', {
                  min: 0,
                  max: 5,
                  step: 0.1,
                  required: true,
                })}
            </>
          )}
          <div className="d-flex gap-2">
            <button className="btn btn-primary">Save changes</button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <input
        aria-label="Search entries"
        className="form-control mb-3"
        placeholder="Search by name or ID"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Name</th>
              <th>{campaign ? 'Placement' : 'Products'}</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong>{r.name || r.title}</strong>
                  <div className="small text-secondary">
                    {r.id} {sub && catalog.categoriesById[r.categoryId]?.name}{' '}
                    {kind === 'sellers' && ' · ' + r.rating + '/5'}
                  </div>
                </td>
                <td>
                  {banner
                    ? '#' + r.displayOrder + ' ' + r.targetLink
                    : promo
                      ? r.productIds.length + ' products'
                      : related(r).length}
                </td>
                <td>
                  <StatusBadge
                    status={
                      !r.isActive
                        ? 'Inactive'
                        : campaign && r.endDate && Date.parse(r.endDate) < Date.now()
                          ? 'Expired'
                          : campaign && Date.parse(r.startDate) > Date.now()
                            ? 'Scheduled'
                            : 'Active'
                    }
                  />
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => {
                        edit(r);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        if (r.isActive && related(r).some((p) => p.isActive !== false))
                          return toast.error('Reassign active products before disabling.');
                        save({ ...r, isActive: !r.isActive });
                        setDraft(null);
                      }}
                    >
                      {r.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && <p>No matching entries.</p>}
    </section>
  );
}

export function Resolutions({ refundsMode }) {
  const { refunds, returns, processReturnDecision, completeRefund } = useOrders();
  const title = refundsMode ? 'Refunds' : 'Returns';
  useDocumentTitle(title + ' — ShopVerse');
  const rows = refundsMode ? refunds : returns;
  function process(r, decision) {
    let result;
    if (refundsMode) {
      if (!window.confirm('Complete simulated refund for ' + r.orderId + '?')) return;
      result = completeRefund(r.id);
    } else {
      const conditionNote = window.prompt(
        decision === 'Rejected' ? 'Rejection reason' : 'Notes (optional)',
        '',
      );
      if (conditionNote === null) return;
      const restock =
        decision === 'Completed' && window.confirm('Add returned units back to sellable stock?');
      result = processReturnDecision(r.id, { decision, conditionNote, restock });
    }
    if (result.ok) toast.success('Updated ' + r.orderId);
    else toast.error(result.error);
  }
  return (
    <section className="nc-card p-4">
      <h1 className="h4 fw-bold">{title}</h1>
      {!rows.length && <p>No requests yet.</p>}
      {rows.map((r) => (
        <div key={r.id} className="border-bottom py-3">
          <Link to={'/admin/orders/' + r.orderId}>{r.orderId}</Link> · {r.customerName} ·{' '}
          <StatusBadge status={r.status} />
          <p className="small text-secondary">
            {r.id} · {formatDateTime(r.createdAt)}
          </p>
          <p>
            {r.reason} {r.conditionNote} {refundsMode && formatCurrency(r.amount)}
          </p>
          {(refundsMode
            ? r.status === 'Pending'
              ? ['Completed']
              : []
            : r.status === 'Pending'
              ? ['Approved', 'Rejected']
              : r.status === 'Approved'
                ? ['Completed']
                : []
          ).map((d) => (
            <button
              key={d}
              className="btn btn-sm btn-outline-primary me-2"
              onClick={() => process(r, d)}
            >
              {d === 'Completed'
                ? refundsMode
                  ? 'Complete refund'
                  : 'Receive return'
                : d === 'Approved'
                  ? 'Approve'
                  : 'Reject'}
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}

export function Alerts() {
  useDocumentTitle('Admin notifications — ShopVerse');
  const { getForAudience, markAsRead, markAllRead, deleteNotification } = useNotifications();
  const rows = getForAudience('admin');
  return (
    <section className="nc-card p-4">
      <h1 className="h4 fw-bold">Notifications</h1>
      <button className="btn btn-sm btn-outline-primary" onClick={() => markAllRead('admin')}>
        Mark all as read
      </button>
      {!rows.length && <p>No notifications yet.</p>}
      {rows.map((n) => (
        <div key={n.id} className="border-bottom py-3">
          <Link
            className={n.read ? 'text-secondary' : 'fw-bold'}
            to={n.link || '/admin/notifications'}
            onClick={() => markAsRead(n.id)}
          >
            {n.title}
          </Link>
          <p className="mb-1">{n.message}</p>
          <small>{formatDateTime(n.createdAt)}</small>
          {!n.read && (
            <button className="btn btn-link btn-sm" onClick={() => markAsRead(n.id)}>
              Mark as read
            </button>
          )}
          <button className="btn btn-link text-danger btn-sm" onClick={() => deleteNotification(n.id)}>
            Dismiss
          </button>
        </div>
      ))}
    </section>
  );
}
