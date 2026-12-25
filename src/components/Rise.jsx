// A heading whose words rise into place one after another when its block comes on.
export default function Rise({ as: Tag = 'h2', children, ...rest }) {
  return <Tag {...rest}>{children.split(' ').map((w, i) => <span key={i} className="rise" style={{ '--i': i }}><span>{w}</span>{' '}</span>)}</Tag>;
}
