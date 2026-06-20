declare module 'halson' {
  type Link = string | { href: string; method?: string };

  interface HalsonResource {
    addLink(rel: string, link: Link): HalsonResource;
  }

  function halson<T extends object>(resource: T): T & HalsonResource;

  export default halson;
}
