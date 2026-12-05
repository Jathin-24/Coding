import React from 'react'
import AddRoundedIcon from '@mui/icons-material/AddRounded';

const Header = () => {
  return (
    <header>
        <div className='home-header-container '>
            <div>
            <h1>TodoX</h1>
            </div>

            <div>
                <button className = "new-task-btn">
                    <span>
                        <AddRoundedIcon fontSize = "large"/>
                     </span>
                     New
                </button>
            </div>
        </div>
    </header>
  )
}

export default Header