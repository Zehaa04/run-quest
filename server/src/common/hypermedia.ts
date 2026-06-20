import halson from 'halson';

export type HypermediaLink = string | { href: string; method?: string };
export type HypermediaLinks = Record<string, HypermediaLink | null | undefined>;

export function toResource<T extends object>(entity: T, links: HypermediaLinks = {}): T {
  const resource = halson({ ...entity }) as T & {
    addLink(rel: string, link: HypermediaLink): T;
  };

  Object.entries(links).forEach(([rel, link]) => {
    if (link) {
      resource.addLink(rel, link);
    }
  });

  return resource;
}

export function toCollection<T extends object>(
  items: T[],
  linkFactory: (item: T) => HypermediaLinks,
): T[] {
  return items.map((item) => toResource(item, linkFactory(item)));
}
