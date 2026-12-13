import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import type { ContentData, ProductRecord } from '../../data/contentTypes';
import { BrochureField, ImageField, MediaPicker } from '../components/MediaPicker';
import { Badge, Button, Field, Select, TextArea, TextInput, Toggle } from '../components/ui';
import { formatRelative, joinList, moveItem, slugify, splitList, uniqueSlug } from '../helpers';

interface ProductsViewProps {
  content: ContentData;
  update: (updater: (draft: ContentData) => ContentData) => void;
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
}

export function ProductsView({ content, update, notify }: ProductsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [visibility, setVisibility] = useState<'all' | 'visible' | 'hidden'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    content.products[0]?.id ?? null
  );

  const products = useMemo(
    () => [...content.products].sort((a, b) => a.order - b.order),
    [content.products]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter(product => {
      if (category !== 'all' && product.category !== category) return false;
      if (visibility === 'visible' && product.hidden) return false;
      if (visibility === 'hidden' && !product.hidden) return false;
      if (!needle) return true;
      return (
        product.title.toLowerCase().includes(needle) ||
        product.subtitle.toLowerCase().includes(needle) ||
        product.brands.join(' ').toLowerCase().includes(needle) ||
        product.id.includes(needle)
      );
    });
  }, [products, query, category, visibility]);

  const selected = content.products.find(product => product.id === selectedId) ?? null;

  const patchProduct = (id: string, patch: Partial<ProductRecord> | ((product: ProductRecord) => Partial<ProductRecord>)) => {
    update(draft => {
      const product = draft.products.find(item => item.id === id);
      if (!product) return draft;
      Object.assign(product, typeof patch === 'function' ? patch(product) : patch);
      return draft;
    });
  };

  const addProduct = () => {
    const taken = new Set(content.products.map(product => product.id));
    const id = uniqueSlug('new-product', taken, 'product');
    const fallbackCategory = content.categories[0]?.catalogLabel ?? 'Crockery';
    const fallbackIsBrandFree = content.categories.some(
      item =>
        item.catalogLabel === fallbackCategory &&
        ['linen', 'guest-amenities', 'kitchen-equipments'].includes(item.id)
    );
    const defaultBrand = content.brandRows.flat()[0]?.name;
    update(draft => {
      draft.products.push({
        id,
        title: 'New product',
        subtitle: '',
        details: '',
        image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/product_catalog_hero_bright.webp',
        category: fallbackCategory,
        brands: fallbackIsBrandFree || !defaultBrand ? [] : [defaultBrand],
        industries: [],
        factors: [],
        detail: null,
        galleryImages: [],
        specs: [],
        brochure: null,
        hidden: true,
        order: draft.products.length
      });
      return draft;
    });
    setSelectedId(id);
    setQuery('');
    setCategory('all');
    setVisibility('all');
    notify({ tone: 'info', title: 'Draft product added', message: 'Fill in the details, then publish.' });
  };

  const deleteProduct = (product: ProductRecord) => {
    if (!window.confirm(`Delete “${product.title}”? This removes it from the catalogue.`)) return;
    update(draft => {
      draft.products = draft.products.filter(item => item.id !== product.id);
      draft.products.forEach((item, index) => {
        item.order = index;
      });
      return draft;
    });
    setSelectedId(current => (current === product.id ? null : current));
  };

  const moveProduct = (product: ProductRecord, direction: -1 | 1) => {
    update(draft => {
      const sorted = [...draft.products].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex(item => item.id === product.id);
      const next = moveItem(sorted, index, index + direction);
      next.forEach((item, position) => {
        item.order = position;
      });
      draft.products = next;
      return draft;
    });
  };

  return (
    <div className="adm-products">
      <section className="adm-list-panel">
        <div className="adm-list-head">
          <div>
            <h1>Products</h1>
            <p>
              {content.products.length} listings ·{' '}
              {content.products.filter(product => product.hidden).length} hidden
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={addProduct}>
            <Plus size={15} /> Add
          </Button>
        </div>

        <div className="adm-list-filters">
          <div className="adm-search">
            <Search size={15} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search products or brands…"
              aria-label="Search products"
            />
          </div>
          <div className="adm-filter-row">
            <Select
              aria-label="Filter by category"
              value={category}
              onChange={event => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {content.categories.map(item => (
                <option key={item.id} value={item.catalogLabel}>
                  {item.title}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by visibility"
              value={visibility}
              onChange={event => setVisibility(event.target.value as typeof visibility)}
            >
              <option value="all">All</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </Select>
          </div>
        </div>

        <div className="adm-product-rows">
          {filtered.length === 0 && (
            <div className="adm-empty adm-empty-compact">
              <strong>No products found</strong>
              <p>Adjust the filters or add a new product.</p>
            </div>
          )}
          {filtered.map(product => (
            <button
              key={product.id}
              type="button"
              className={`adm-product-row${product.id === selectedId ? ' is-active' : ''}${
                product.hidden ? ' is-hidden' : ''
              }`}
              onClick={() => setSelectedId(product.id)}
            >
              <span className="adm-product-thumb">
                {product.image ? <img src={product.image} alt="" loading="lazy" /> : <ImageIcon size={18} />}
              </span>
              <span className="adm-product-row-copy">
                <strong>{product.title}</strong>
                <small>
                  {product.category}
                  {product.brands.length > 0 && ` · ${product.brands.join(', ')}`}
                </small>
              </span>
              {product.hidden ? (
                <EyeOff size={14} className="adm-row-flag" aria-label="Hidden" />
              ) : (
                <ChevronRight size={15} className="adm-row-chevron" />
              )}
            </button>
          ))}
        </div>
      </section>

      <section className="adm-editor-panel">
        {selected ? (
          <ProductEditor
            key={selected.id}
            product={selected}
            products={products}
            content={content}
            notify={notify}
            onPatch={patch => patchProduct(selected.id, patch)}
            onDelete={() => deleteProduct(selected)}
            onMove={direction => moveProduct(selected, direction)}
            onRenameId={nextId => {
              update(draft => {
                const product = draft.products.find(item => item.id === selected.id);
                if (!product) return draft;
                if (draft.products.some(item => item.id === nextId && item.id !== selected.id)) {
                  return draft;
                }
                product.id = nextId;
                return draft;
              });
              setSelectedId(nextId);
            }}
          />
        ) : (
          <div className="adm-editor-empty">
            <span className="adm-editor-empty-icon">
              <ImageIcon size={26} />
            </span>
            <h2>Select a product</h2>
            <p>Choose a listing on the left to edit its details, imagery and specifications.</p>
          </div>
        )}
      </section>
    </div>
  );
}

interface ProductEditorProps {
  product: ProductRecord;
  products: ProductRecord[];
  content: ContentData;
  notify: ProductsViewProps['notify'];
  onPatch: (
    patch: Partial<ProductRecord> | ((product: ProductRecord) => Partial<ProductRecord>)
  ) => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
  onRenameId: (id: string) => void;
}

function ProductEditor({
  product,
  products,
  content,
  notify,
  onPatch,
  onDelete,
  onMove,
  onRenameId
}: ProductEditorProps) {
  const [tab, setTab] = useState<'details' | 'media' | 'specs' | 'story'>('details');
  const [idDraft, setIdDraft] = useState(product.id);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryTarget, setGalleryTarget] = useState<'add' | number>('add');
  const idTaken = products.some(item => item.id === idDraft && item.id !== product.id);
  const slugCandidate = slugify(idDraft);

  const brandOptions = useMemo(
    () => Array.from(new Set(content.brandRows.flat().map(brand => brand.name))).sort(),
    [content.brandRows]
  );

  const unbrandedLabels = useMemo(
    () =>
      new Set(
        content.categories
          .filter(category =>
            ['linen', 'guest-amenities', 'kitchen-equipments'].includes(category.id)
          )
          .map(category => category.catalogLabel)
      ),
    [content.categories]
  );

  const unbranded = unbrandedLabels.has(product.category);
  const brandCount = product.brands.length;
  const brandHint = unbranded
    ? 'This category is brand-free — leave brands empty.'
    : brandCount === 1
      ? 'Exactly one brand is required.'
      : 'Add exactly one brand.';

  const updateSpec = (index: number, patch: { label?: string; value?: string }) => {
    onPatch(current => ({
      specs: current.specs.map((spec, position) =>
        position === index ? { ...spec, ...patch } : spec
      )
    }));
  };

  const updateDetail = (patch: Partial<NonNullable<ProductRecord['detail']>>) => {
    onPatch(current => ({
      detail: {
        tagline: current.detail?.tagline ?? '',
        writeup: current.detail?.writeup ?? [],
        ...current.detail,
        ...patch
      }
    }));
  };

  const writeupText = (product.detail?.writeup ?? []).join('\n\n');

  return (
    <div className="adm-editor">
      <header className="adm-editor-head">
        <div className="adm-editor-title">
          <div>
            <h2>{product.title || 'Untitled product'}</h2>
            <p>
              {product.category}
              {product.brands.length > 0 && ` · ${product.brands.join(', ')}`}
            </p>
          </div>
          <div className="adm-editor-head-actions">
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move up"
              onClick={() => onMove(-1)}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              className="adm-icon-btn"
              aria-label="Move down"
              onClick={() => onMove(1)}
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              className="adm-icon-btn adm-icon-btn-danger"
              aria-label="Delete product"
              onClick={onDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        <div className="adm-editor-badges">
          <Toggle
            checked={!product.hidden}
            onChange={checked => onPatch({ hidden: !checked })}
            label={product.hidden ? 'Hidden from site' : 'Visible on site'}
          />
          <Badge tone={product.hidden ? 'amber' : 'green'}>
            {product.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
            {product.hidden ? 'Draft' : 'Live'}
          </Badge>
        </div>
      </header>

      <nav className="adm-editor-tabs" aria-label="Product sections">
        {(
          [
            ['details', 'Details'],
            ['media', 'Media'],
            ['specs', `Specs (${product.specs.length})`],
            ['story', 'Story']
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? 'is-active' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="adm-editor-body">
        {tab === 'details' && (
          <div className="adm-form-grid">
            <Field label="Title" htmlFor="product-title" className="span-2">
              <TextInput
                id="product-title"
                value={product.title}
                onChange={event => onPatch({ title: event.target.value })}
              />
            </Field>

            <Field
              label="Subtitle"
              htmlFor="product-subtitle"
              hint="Short descriptor shown under the title and on cards."
              className="span-2"
            >
              <TextInput
                id="product-subtitle"
                value={product.subtitle}
                onChange={event => onPatch({ subtitle: event.target.value })}
              />
            </Field>

            <Field label="Category" htmlFor="product-category">
              <Select
                id="product-category"
                value={product.category}
                onChange={event => {
                  const nextCategory = event.target.value;
                  const brandFree = unbrandedLabels.has(nextCategory);
                  onPatch({
                    category: nextCategory,
                    ...(brandFree ? { brands: [] } : {})
                  });
                }}
              >
                {content.categories.map(item => (
                  <option key={item.id} value={item.catalogLabel}>
                    {item.title}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Brand"
              htmlFor="product-brand"
              hint={brandHint}
              error={
                unbranded && brandCount > 0
                  ? 'Remove the brand for this category.'
                  : !unbranded && brandCount !== 1
                    ? 'This category needs exactly one brand.'
                    : undefined
              }
            >
              <TextInput
                id="product-brand"
                list="product-brand-options"
                value={joinList(product.brands)}
                placeholder={unbranded ? 'No brand' : 'e.g. Ocean'}
                onChange={event =>
                  onPatch({ brands: splitList(event.target.value).slice(0, 1) })
                }
              />
              <datalist id="product-brand-options">
                {brandOptions.map(name => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </Field>

            <Field label="Product ID" htmlFor="product-id" hint="Used in links. Lowercase letters, numbers and dashes.">
              <div className="adm-inline-input">
                <TextInput
                  id="product-id"
                  value={idDraft}
                  onChange={event => setIdDraft(event.target.value)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!slugCandidate || idTaken || slugCandidate === product.id}
                  onClick={() => onRenameId(slugCandidate)}
                >
                  <Check size={14} /> Apply
                </Button>
              </div>
              {idTaken && <span className="adm-field-error">That ID is already in use.</span>}
            </Field>

            <Field label="Summary" htmlFor="product-details" hint="One or two sentences for listings." className="span-2">
              <TextArea
                id="product-details"
                rows={3}
                value={product.details}
                onChange={event => onPatch({ details: event.target.value })}
              />
            </Field>

            <Field
              label="Industries"
              htmlFor="product-industries"
              hint="Comma separated, e.g. Hotels, Restaurants."
            >
              <TextInput
                id="product-industries"
                value={joinList(product.industries)}
                onChange={event => onPatch({ industries: splitList(event.target.value) })}
              />
            </Field>

            <Field
              label="Factors"
              htmlFor="product-factors"
              hint="Comma separated buying factors, e.g. Durability, Hygiene."
            >
              <TextInput
                id="product-factors"
                value={joinList(product.factors)}
                onChange={event => onPatch({ factors: splitList(event.target.value) })}
              />
            </Field>

            <div className="span-2">
              <BrochureField
                label="Product catalogue (PDF)"
                value={product.brochure ?? ''}
                onChange={value => onPatch({ brochure: value.trim() ? value.trim() : null })}
                notify={notify}
                hint="Optional PDF shown on the Product Catalogue button. Leave blank to fall back to the brand catalogue."
              />
            </div>
          </div>
        )}

        {tab === 'media' && (
          <div className="adm-form-stack">
            <ImageField
              label="Primary image"
              value={product.image}
              onChange={value => onPatch({ image: value })}
              notify={notify}
              hint="Shown on product cards and category grids."
            />

            <div className="adm-field">
              <div className="adm-field-heading">
                <span className="adm-field-label">Gallery</span>
                <Button size="sm" variant="secondary" onClick={() => { setGalleryTarget('add'); setGalleryOpen(true); }}>
                  <Plus size={14} /> Add image
                </Button>
              </div>
              {product.galleryImages.length === 0 ? (
                <div className="adm-gallery-empty">
                  <ImageIcon size={20} />
                  <span>No gallery images yet. The primary image is used as a fallback.</span>
                </div>
              ) : (
                <div className="adm-gallery">
                  {product.galleryImages.map((url, index) => (
                    <div key={`${url}-${index}`} className="adm-gallery-item">
                      <img src={url} alt="" loading="lazy" />
                      <div className="adm-gallery-actions">
                        <button
                          type="button"
                          className="adm-icon-btn"
                          aria-label="Replace image"
                          onClick={() => {
                            setGalleryTarget(index);
                            setGalleryOpen(true);
                          }}
                        >
                          <ImageIcon size={14} />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn adm-icon-btn-danger"
                          aria-label="Remove image"
                          onClick={() =>
                            onPatch(current => ({
                              galleryImages: current.galleryImages.filter((_, position) => position !== index)
                            }))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <MediaPicker
              open={galleryOpen}
              onClose={() => setGalleryOpen(false)}
              currentUrl={typeof galleryTarget === 'number' ? product.galleryImages[galleryTarget] : undefined}
              notify={notify}
              onSelect={url => {
                onPatch(current => {
                  const gallery = [...current.galleryImages];
                  if (galleryTarget === 'add' || galleryTarget >= gallery.length) {
                    gallery.push(url);
                  } else {
                    gallery[galleryTarget] = url;
                  }
                  return { galleryImages: gallery };
                });
              }}
            />
          </div>
        )}

        {tab === 'specs' && (
          <div className="adm-form-stack">
            <div className="adm-specs-head">
              <div>
                <h3>Item specifications</h3>
                <p>These rows appear in the product detail panel. Product, classification and brand are added automatically.</p>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  onPatch(current => ({ specs: [...current.specs, { label: '', value: '' }] }))
                }
              >
                <Plus size={14} /> Add row
              </Button>
            </div>

            {product.specs.length === 0 ? (
              <div className="adm-empty adm-empty-compact">
                <strong>No specifications yet</strong>
                <p>Add dimensions, material, capacity or other buying details.</p>
              </div>
            ) : (
              <div className="adm-spec-rows">
                {product.specs.map((spec, index) => (
                  <div key={index} className="adm-spec-row">
                    <TextInput
                      aria-label="Specification label"
                      value={spec.label}
                      placeholder="Label (e.g. Material)"
                      onChange={event => updateSpec(index, { label: event.target.value })}
                    />
                    <TextInput
                      aria-label="Specification value"
                      value={spec.value}
                      placeholder="Value (e.g. Stainless steel)"
                      onChange={event => updateSpec(index, { value: event.target.value })}
                    />
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn-danger"
                      aria-label="Remove specification"
                      onClick={() =>
                        onPatch(current => ({
                          specs: current.specs.filter((_, position) => position !== index)
                        }))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'story' && (
          <div className="adm-form-stack">
            <div className="adm-toggle-card">
              <div>
                <strong>Product story</strong>
                <p>Rich copy shown above the specification table on the product page.</p>
              </div>
              <Toggle
                checked={Boolean(product.detail)}
                onChange={checked =>
                  onPatch({
                    detail: checked
                      ? { tagline: product.subtitle || product.title, writeup: [] }
                      : null
                  })
                }
                label={product.detail ? 'Enabled' : 'Disabled'}
              />
            </div>

            {product.detail && (
              <>
                <Field label="Tagline" htmlFor="detail-tagline">
                  <TextInput
                    id="detail-tagline"
                    value={product.detail.tagline}
                    onChange={event => updateDetail({ tagline: event.target.value })}
                  />
                </Field>

                <Field
                  label="Write-up"
                  htmlFor="detail-writeup"
                  hint="Separate paragraphs with a blank line."
                >
                  <TextArea
                    id="detail-writeup"
                    rows={7}
                    value={writeupText}
                    onChange={event =>
                      updateDetail({
                        writeup: event.target.value
                          .split(/\n\s*\n/)
                          .map(part => part.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </Field>

                <div className="adm-toggle-card">
                  <div>
                    <strong>Lineup</strong>
                    <p>Spoons / forks / knives lists for cutlery-style ranges.</p>
                  </div>
                  <Toggle
                    checked={Boolean(product.detail.lineup)}
                    onChange={checked =>
                      updateDetail({
                        lineup: checked ? { spoons: [], forks: [], knives: [] } : undefined
                      })
                    }
                    label={product.detail.lineup ? 'Enabled' : 'Disabled'}
                  />
                </div>

                {product.detail.lineup && (
                  <div className="adm-form-grid">
                    {(['spoons', 'forks', 'knives'] as const).map(key => (
                      <Field key={key} label={key[0].toUpperCase() + key.slice(1)} htmlFor={`lineup-${key}`} hint="One per line.">
                        <TextArea
                          id={`lineup-${key}`}
                          rows={4}
                          value={(product.detail?.lineup?.[key] ?? []).join('\n')}
                          onChange={event =>
                            updateDetail({
                              lineup: {
                                spoons: product.detail?.lineup?.spoons ?? [],
                                forks: product.detail?.lineup?.forks ?? [],
                                knives: product.detail?.lineup?.knives ?? [],
                                [key]: event.target.value
                                  .split('\n')
                                  .map(line => line.trim())
                                  .filter(Boolean)
                              }
                            })
                          }
                        />
                      </Field>
                    ))}
                  </div>
                )}

                <div className="adm-toggle-card">
                  <div>
                    <strong>Portfolio</strong>
                    <p>Brand portfolio chips shown with the write-up.</p>
                  </div>
                  <Toggle
                    checked={Boolean(product.detail.portfolio)}
                    onChange={checked =>
                      updateDetail({ portfolio: checked ? [] : undefined })
                    }
                    label={product.detail.portfolio ? 'Enabled' : 'Disabled'}
                  />
                </div>

                {product.detail.portfolio && (
                  <Field label="Portfolio items" htmlFor="detail-portfolio" hint="One per line.">
                    <TextArea
                      id="detail-portfolio"
                      rows={4}
                      value={(product.detail.portfolio ?? []).join('\n')}
                      onChange={event =>
                        updateDetail({
                          portfolio: event.target.value
                            .split('\n')
                            .map(line => line.trim())
                            .filter(Boolean)
                        })
                      }
                    />
                  </Field>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <footer className="adm-editor-foot">
        <span>Last content update {formatRelative(content.updatedAt)}</span>
        <span className="adm-editor-foot-id">/{product.id}</span>
      </footer>
    </div>
  );
}
