import logo from '@/assets/traffix-logo.png.asset.json';

export function Brand() {
  return <span className="brand"><img className="brand-mark" src={logo.url} alt="" width={38} height={38} />TRAFFIX<span className="sr-only">Traffic and navigation</span></span>;
}
