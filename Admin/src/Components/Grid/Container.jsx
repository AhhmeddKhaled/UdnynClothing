export default function Container({children, classess}) {
    return (
        <div className={classess}>
            { children }
        </div>
    )
}