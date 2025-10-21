import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import ChartPage from './ChartPage';
import Navigator from '../components/Navigator';

function ResearchPage() {
  return (
    <>
      <div className="search-page">
        <h3>SQL, 차트 분석</h3>
        <table>
          <thead>
            <tr>
              <th>
                <NavLink
                  to="/research/chart1"
                  style={({ isActive }) => ({
                    display: 'block',
                    textDecoration: 'none',
                    backgroundColor: isActive ? '#e0f0ff' : 'transparent',
                    fontWeight: isActive ? 700 : 400,
                  })}
                >
                  Chart 1
                </NavLink>
              </th>
              <th>
                <NavLink
                  to="/research/chart2"
                  style={({ isActive }) => ({
                    display: 'block',
                    textDecoration: 'none',
                    backgroundColor: isActive ? '#e0f0ff' : 'transparent',
                    fontWeight: isActive ? 700 : 400,
                  })}
                >
                  Chart 2
                </NavLink>
              </th>
              <th>
                <NavLink
                  to="/research/chart3"
                  style={({ isActive }) => ({
                    display: 'block',
                    textDecoration: 'none',
                    backgroundColor: isActive ? '#e0f0ff' : 'transparent',
                    fontWeight: isActive ? 700 : 400,
                  })}
                >
                  Chart 3
                </NavLink>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={3}>
                <Routes>
                  <Route index element={<Navigate to="/research/chart1" replace />} />
                  <Route path=":which" element={<ChartPage />} />
                  <Route path="*" element={<Navigate to="/research/chart1" replace />} />
                </Routes>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Navigator />
    </>
  );
}

export default ResearchPage;
