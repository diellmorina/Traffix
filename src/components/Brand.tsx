import logo from '@/assets/traffix-logo.png.asset.json';

export function Brand() {
  return <span className="brand"><img className="brand-mark" src={logo.url} alt="" width={38} height={38} /><span>TRAFFI<span className="brand-x">X</span></span><span className="sr-only">Traffic and navigation</span></span>;
}
