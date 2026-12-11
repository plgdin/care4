import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Plus,
  Trash2,
  Users
} from 'lucide-react';
import type { CategoryItem, ContentData } from '../../data/contentTypes';
import { ImageField } from '../components/MediaPicker';
import { Badge, Button, Field, SectionHeader, TextArea, TextInput } from '../components/ui';
import { moveItem, uniqueSlug } from '../helpers';

interface TaxonomyProps {
  content: ContentData;
  update: (updater: (draft: ContentData) => ContentData) => void;
  notify: (toast: { tone: 'success' | 'error' | 'info'; title: string; message?: string }) => void;
}

export function TaxonomyView({ content, update, notify }: TaxonomyProps) {
  const [section, setSection] = useState<'categories' | 'brands'>('categories');

  const categories = useMemo(
    () => [...content.categories].sort((a, b) => a.order - b.order),
    [content.categories]
  );

  const productCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of content.products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, [content.products]);

  const patchCategory = (id: string, patch: Partial<CategoryItem>) => {
    update(draft => {
      const category = draft.categories.find(item => item.id === id);
      if (!category) return draft;
      Object.assign(category, patch);
      return draft;
    });
  };

  const renameCatalogLabel = (category: CategoryItem, nextLabel: string) => {
    const clean = nextLabel.trim();
    if (!clean || clean === category.catalogLabel) return;
    const clash = content.categories.some(
      item =>
        item.id !== category.id &&
        item.catalogLabel.toLowerCase() === clean.toLowerCase()
    );
    if (clash) {
      notify({
        tone: 'error',
        title: 'Catalogue label already exists',
        message: 'Each category needs a unique label.'
      });
      return;
    }
    const productsAffected = content.products.filter(
      product => product.category === category.catalogLabel
    ).length;
    if (
      productsAffected > 0 &&
      !window.confirm(
        `Update ${productsAffected} product${productsAffected === 1 ? '' : 's'} from “${
          category.catalogLabel
        }” to “${clean}”?`
      )
    ) {
      return;
    }
    update(draft => {
      const target = draft.categories.find(item => item.id === category.id);
      if (!target) return draft;
      const previous = target.catalogLabel;
      target.catalogLabel = clean;
      draft.products.forEach(product => {
        if (product.category === previous) product.category = clean;
      });
      return draft;
    });
  };

  const addCategory = () => {
    const taken = new Set(content.categories.map(category => category.id));
    const id = uniqueSlug('new-category', taken, 'category');
    const labelTaken = new Set(content.categories.map(category => category.catalogLabel));
    const catalogLabel = labelTaken.has('New Category') ? `New Category ${taken.size + 1}` : 'New Category';
    update(draft => {
      draft.categories.push({
        id,
        title: 'New category',
        subtitle: '',
        image: '/images/product_catalog_hero_bright.webp',
        catalogLabel,
        order: draft.categories.length
      });
      return draft;
    });
    notify({ tone: 'info', title: 'Category added', message: 'Set a title and catalogue label.' });
  };

  const deleteCategory = (category: CategoryItem) => {
    const count = productCounts.get(category.catalogLabel) ?? 0;
    if (count > 0) {
      notify({
        tone: 'error',
        title: 'Category is in use',
        message: `${count} product${count === 1 ? '' : 's'} still use this category. Move them first.`
      });
      return;
    }
    if (!window.confirm(`Delete the “${category.title}” category?`)) return;
    update(draft => {
      draft.categories = draft.categories
        .filter(item => item.id !== category.id)
        .sort((a, b) => a.order - b.order)
        .map((item, index) => ({ ...item, order: index }));
      return draft;
    });
  };

  const moveCategory = (category: CategoryItem, direction: -1 | 1) => {
    update(draft => {
      const sorted = [...draft.categories].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex(item => item.id === category.id);
      const next = moveItem(sorted, index, index + direction);
      next.forEach((item, position) => {
        item.order = position;
      });
      draft.categories = next;
      return draft;
    });
  };

  const renameBrand = (rowIndex: number, brandIndex: number, nextName: string) => {
    const next = nextName.trim();
    const current = content.brandRows[rowIndex]?.[brandIndex];
    if (!current || !next || next === current.name) return;
    const otherBrands = content.brandRows.flat().some(brand => brand.name === next);
    if (otherBrands) {
      notify({ tone: 'error', title: 'Brand already exists', message: 'Use a unique brand name.' });
      return;
    }
    update(draft => {
      const brand = draft.brandRows[rowIndex]?.[brandIndex];
      if (!brand) return draft;
      const previous = brand.name;
      brand.name = next;
      draft.products.forEach(product => {
        product.brands = product.brands.map(name => (name === previous ? next : name));
      });
      if (draft.brandBrochures[previous]) {
        draft.brandBrochures[next] = draft.brandBrochures[previous];
        delete draft.brandBrochures[previous];
      }
      return draft;
    });
  };

  return (
    <div className="adm-page">
      <SectionHeader
        title="Categories & brands"
        description="Catalogue structure shared by the product grid, filters and product pages."
        actions={undefined}
      />

      <div className="adm-segmented adm-segmented-lg">
        <button
          type="button"
          className={section === 'categories' ? 'is-active' : ''}
          onClick={() => setSection('categories')}
        >
          Categories ({content.categories.length})
        </button>
        <button
          type="button"
          className={section === 'brands' ? 'is-active' : ''}
          onClick={() => setSection('brands')}
        >
          Brands ({content.brandRows.flat().length})
        </button>
      </div>

      {section === 'categories' ? (
        <div className="adm-taxonomy">
          <div className="adm-taxonomy-head">
            <p>
              Display order controls the category grid. The catalogue label is the value stored on
              products — renaming it moves every linked product.
            </p>
            <Button variant="primary" size="sm" onClick={addCategory}>
              <Plus size={15} /> Add category
            </Button>
          </div>

          {categories.map((category, index) => (
            <article key={category.id} className="adm-tax-card">
              <div className="adm-tax-card-media">
                {category.image ? (
                  <img src={category.image} alt="" loading="lazy" />
                ) : (
                  <span className="adm-image-placeholder">
                    <ImageIcon size={20} />
                  </span>
                )}
                <Badge tone="blue">{productCounts.get(category.catalogLabel) ?? 0} products</Badge>
              </div>

              <div className="adm-tax-card-body">
                <div className="adm-tax-card-top">
                  <div>
                    <h3>{category.title || 'Untitled category'}</h3>
                    <code>{category.id}</code>
                  </div>
                  <div className="adm-row-actions">
                    <button
                      type="button"
                      className="adm-icon-btn"
                      aria-label="Move up"
                      disabled={index === 0}
                      onClick={() => moveCategory(category, -1)}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn"
                      aria-label="Move down"
                      disabled={index === categories.length - 1}
                      onClick={() => moveCategory(category, 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn adm-icon-btn-danger"
                      aria-label="Delete category"
                      onClick={() => deleteCategory(category)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="adm-form-grid">
                  <Field label="Title" htmlFor={`cat-title-${category.id}`}>
                    <TextInput
                      id={`cat-title-${category.id}`}
                      value={category.title}
                      onChange={event => patchCategory(category.id, { title: event.target.value })}
                    />
                  </Field>
                  <Field label="Catalogue label" htmlFor={`cat-label-${category.id}`} hint="Stored on products.">
                    <TextInput
                      id={`cat-label-${category.id}`}
                      defaultValue={category.catalogLabel}
                      key={category.catalogLabel}
                      onBlur={event => renameCatalogLabel(category, event.target.value)}
                    />
                  </Field>
                  <Field label="Subtitle" htmlFor={`cat-sub-${category.id}`} className="span-2">
                    <TextArea
                      id={`cat-sub-${category.id}`}
                      rows={2}
                      value={category.subtitle}
                      onChange={event => patchCategory(category.id, { subtitle: event.target.value })}
                    />
                  </Field>
                  <div className="span-2">
                    <ImageField
                      label="Category image"
                      value={category.image}
                      onChange={value => patchCategory(category.id, { image: value })}
                      notify={notify}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <BrandsEditor content={content} update={update} notify={notify} onRename={renameBrand} />
      )}
    </div>
  );
}

function BrandsEditor({
  content,
  update,
  notify,
  onRename
}: {
  content: ContentData;
  update: TaxonomyProps['update'];
  notify: TaxonomyProps['notify'];
  onRename: (rowIndex: number, brandIndex: number, name: string) => void;
}) {
  const patchBrand = (
    rowIndex: number,
    brandIndex: number,
    patch: { logo?: string; scale?: number }
  ) => {
    update(draft => {
      const brand = draft.brandRows[rowIndex]?.[brandIndex];
      if (!brand) return draft;
      Object.assign(brand, patch);
      return draft;
    });
  };

  const addBrand = (rowIndex: number) => {
    const taken = new Set(content.brandRows.flat().map(brand => brand.name));
    let name = 'New brand';
    let suffix = 1;
    while (taken.has(name)) {
      suffix += 1;
      name = `New brand ${suffix}`;
    }
    update(draft => {
      draft.brandRows[rowIndex].push({
        name,
        logo: '/images/product_catalog_hero_bright.webp'
      });
      return draft;
    });
  };

  const removeBrand = (rowIndex: number, brandIndex: number) => {
    const brand = content.brandRows[rowIndex][brandIndex];
    const used = content.products.filter(product => product.brands.includes(brand.name)).length;
    if (used > 0) {
      notify({
        tone: 'error',
        title: 'Brand is in use',
        message: `${used} product${used === 1 ? '' : 's'} reference this brand. Remove it from them first.`
      });
      return;
    }
    if (!window.confirm(`Remove “${brand.name}” from the brand grid?`)) return;
    update(draft => {
      draft.brandRows[rowIndex].splice(brandIndex, 1);
      return draft;
    });
  };

  const addRow = () => {
    update(draft => {
      draft.brandRows.push([]);
      return draft;
    });
  };

  return (
    <div className="adm-brands">
      <p className="adm-taxonomy-lede">
        Brands are grouped into display rows. Logos should be transparent PNG or WebP files on a
        light background.
      </p>

      {content.brandRows.map((row, rowIndex) => (
        <section key={rowIndex} className="adm-brand-row">
          <header className="adm-brand-row-head">
            <h3>
              <Users size={15} /> Row {rowIndex + 1}
              <span>{row.length} brands</span>
            </h3>
            <Button variant="secondary" size="sm" onClick={() => addBrand(rowIndex)}>
              <Plus size={14} /> Add brand
            </Button>
          </header>

          <div className="adm-brand-grid">
            {row.map((brand, brandIndex) => (
              <div key={`${brand.name}-${brandIndex}`} className="adm-brand-card">
                <div className="adm-brand-logo">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt=""
                      style={{ transform: `scale(${brand.scale ?? 1})` }}
                    />
                  ) : (
                    <ImageIcon size={18} />
                  )}
                </div>
                <TextInput
                  aria-label="Brand name"
                  defaultValue={brand.name}
                  key={brand.name}
                  onBlur={event => onRename(rowIndex, brandIndex, event.target.value)}
                />
                <div className="adm-brand-card-actions">
                  <ImageField
                    label="Logo"
                    value={brand.logo}
                    onChange={value => patchBrand(rowIndex, brandIndex, { logo: value })}
                    notify={notify}
                  />
                  <label className="adm-scale">
                    <span>Scale</span>
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.05}
                      value={brand.scale ?? 1}
                      onChange={event =>
                        patchBrand(rowIndex, brandIndex, {
                          scale: Number(event.target.value)
                        })
                      }
                    />
                    <em>{(brand.scale ?? 1).toFixed(2)}×</em>
                  </label>
                </div>
                <Field
                  label="Brochure URL"
                  htmlFor={`brand-brochure-${rowIndex}-${brandIndex}`}
                  hint="Optional catalogue PDF shown on product pages."
                >
                  <TextInput
                    id={`brand-brochure-${rowIndex}-${brandIndex}`}
                    value={content.brandBrochures[brand.name] ?? ''}
                    placeholder="/brochures/example.pdf"
                    onChange={event => {
                      const value = event.target.value;
                      update(draft => {
                        if (value.trim()) {
                          draft.brandBrochures[brand.name] = value;
                        } else {
                          delete draft.brandBrochures[brand.name];
                        }
                        return draft;
                      });
                    }}
                  />
                </Field>

                <button
                  type="button"
                  className="adm-btn adm-btn-ghost adm-btn-sm adm-brand-remove"
                  onClick={() => removeBrand(rowIndex, brandIndex)}
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}

      <Button variant="secondary" onClick={addRow}>
        <Plus size={15} /> Add display row
      </Button>
    </div>
  );
}
