export function Header({ title }: { title: string }) {
    return (
        <header className="bg-white shadow-sm">
            <div className="flex h-16 items-center justify-between px-6">
                <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                <div className="flex items-center space-x-4">
                    <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-0.5 text-sm font-medium text-green-800">
                        System Online
                    </span>
                </div>
            </div>
        </header>
    );
}
