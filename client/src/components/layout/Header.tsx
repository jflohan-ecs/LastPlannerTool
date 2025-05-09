interface HeaderProps {
  toggleSidebar: () => void;
  projectName: string;
  projectStatus: string;
  userName?: string;
  onLogout?: () => void;
}

export default function Header({ toggleSidebar, projectName, projectStatus, userName, onLogout }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-2">
          <button 
            className="md:hidden text-gray-600 mr-2"
            onClick={toggleSidebar}
          >
            <span className="material-icons">menu</span>
          </button>
          <h2 className="text-lg font-semibold">{projectName}</h2>
          <span className={`
            text-xs font-medium px-2.5 py-0.5 rounded
            ${projectStatus === 'Active' ? 'bg-green-100 text-green-800' : 
              projectStatus === 'At Risk' ? 'bg-amber-100 text-amber-800' : 
              'bg-red-100 text-red-800'}
          `}>
            {projectStatus}
          </span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input 
              type="text" 
              className="bg-gray-100 rounded-full py-1 px-4 pl-9 text-sm" 
              placeholder="Search..."
            />
            <span className="material-icons text-gray-500 text-sm absolute left-2 top-1">search</span>
          </div>
          <button className="relative">
            <span className="material-icons text-gray-600">notifications</span>
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">3</span>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-700">
              {userName?.charAt(0) || 'U'}
            </div>
            {onLogout && (
              <button 
                onClick={onLogout} 
                className="text-gray-600 hover:text-gray-800"
                title="Logout"
              >
                <span className="material-icons text-sm">logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
