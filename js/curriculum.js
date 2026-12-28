// Home page outline: grade → chapter → lesson of the common textbook set
// ("Kết nối tri thức"), grades 10 to 12. `types` are module ids.
(function (root) {
  'use strict';

  const L = (id, vi, en, types = []) => ({ id, vi, en, types });
  const C = (id, vi, en, lessons) => ({ id, vi, en, lessons });
  const G = (id, vi, en, chapters) => ({ id, vi, en, chapters });

  const CURRICULUM = [
    G('g10', 'Lớp 10', 'Grade 10', [
      C('g10c1', 'Mệnh đề và tập hợp', 'Statements and sets', [
        L('g10b1', 'Mệnh đề', 'Statements'),
        L('g10b2', 'Tập hợp và các phép toán trên tập hợp', 'Sets and set operations', ['intervals']),
      ]),
      C('g10c2', 'Bất phương trình và hệ bất phương trình bậc nhất hai ẩn', 'Linear inequalities in two variables', [
        L('g10b3', 'Bất phương trình bậc nhất hai ẩn', 'Linear inequalities in two variables'),
        L('g10b4', 'Hệ bất phương trình bậc nhất hai ẩn', 'Systems of linear inequalities'),
      ]),
      C('g10c3', 'Hệ thức lượng trong tam giác', 'Relations in triangles', [
        L('g10b5', 'Giá trị lượng giác của một góc từ 0° đến 180°', 'Trigonometric values from 0° to 180°'),
        L('g10b6', 'Hệ thức lượng trong tam giác', 'Laws of sines and cosines'),
      ]),
      C('g10c4', 'Vectơ', 'Vectors', [
        L('g10b7', 'Các khái niệm mở đầu', 'Basic concepts'),
        L('g10b8', 'Tổng và hiệu của hai vectơ', 'Adding and subtracting vectors'),
        L('g10b9', 'Tích của một vectơ với một số', 'Scalar multiplication'),
        L('g10b10', 'Vectơ trong mặt phẳng toạ độ', 'Vectors in the coordinate plane'),
        L('g10b11', 'Tích vô hướng của hai vectơ', 'The dot product'),
      ]),
      C('g10c5', 'Các số đặc trưng của mẫu số liệu không ghép nhóm', 'Statistics of ungrouped data', [
        L('g10b12', 'Số gần đúng và sai số', 'Approximations and errors'),
        L('g10b13', 'Các số đặc trưng đo xu thế trung tâm', 'Measures of centre'),
        L('g10b14', 'Các số đặc trưng đo độ phân tán', 'Measures of spread'),
      ]),
      C('g10c6', 'Hàm số, đồ thị và ứng dụng', 'Functions, graphs and applications', [
        L('g10b15', 'Hàm số', 'Functions'),
        L('g10b16', 'Hàm số bậc hai', 'Quadratic functions', ['roots']),
        L('g10b17', 'Dấu của tam thức bậc hai', 'Sign of a quadratic', ['quadratic', 'rootsign']),
        L('g10b18', 'Phương trình quy về phương trình bậc hai', 'Equations reducible to quadratics', ['radical']),
      ]),
      C('g10c7', 'Phương pháp toạ độ trong mặt phẳng', 'Coordinate geometry in the plane', [
        L('g10b19', 'Phương trình đường thẳng', 'Equations of lines'),
        L('g10b20', 'Vị trí tương đối giữa hai đường thẳng. Góc và khoảng cách', 'Two lines: position, angle and distance'),
        L('g10b21', 'Đường tròn trong mặt phẳng toạ độ', 'Circles in the coordinate plane', ['circle', 'circles']),
        L('g10b22', 'Ba đường conic', 'The three conics', ['ellipse']),
      ]),
      C('g10c8', 'Đại số tổ hợp', 'Combinatorics', [
        L('g10b23', 'Quy tắc đếm', 'Counting rules'),
        L('g10b24', 'Hoán vị, chỉnh hợp và tổ hợp', 'Permutations and combinations'),
        L('g10b25', 'Nhị thức Newton', 'The binomial theorem'),
      ]),
      C('g10c9', 'Tính xác suất theo định nghĩa cổ điển', 'Classical probability', [
        L('g10b26', 'Biến cố và định nghĩa cổ điển của xác suất', 'Events and classical probability'),
        L('g10b27', 'Thực hành tính xác suất theo định nghĩa cổ điển', 'Computing classical probability'),
      ]),
    ]),
    G('g11', 'Lớp 11', 'Grade 11', [
      C('g11c1', 'Hàm số lượng giác và phương trình lượng giác', 'Trigonometric functions and equations', [
        L('g11b1', 'Giá trị lượng giác của góc lượng giác', 'Trigonometric values of angles'),
        L('g11b2', 'Công thức lượng giác', 'Trigonometric identities'),
        L('g11b3', 'Hàm số lượng giác', 'Trigonometric functions'),
        L('g11b4', 'Phương trình lượng giác cơ bản', 'Basic trigonometric equations', ['trig']),
      ]),
      C('g11c2', 'Dãy số. Cấp số cộng và cấp số nhân', 'Sequences and progressions', [
        L('g11b5', 'Dãy số', 'Sequences'),
        L('g11b6', 'Cấp số cộng', 'Arithmetic progressions'),
        L('g11b7', 'Cấp số nhân', 'Geometric progressions'),
      ]),
      C('g11c3', 'Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm', 'Measures of centre for grouped data', [
        L('g11b8', 'Mẫu số liệu ghép nhóm', 'Grouped data'),
        L('g11b9', 'Các số đặc trưng đo xu thế trung tâm', 'Measures of centre'),
      ]),
      C('g11c4', 'Quan hệ song song trong không gian', 'Parallelism in space', [
        L('g11b10', 'Đường thẳng và mặt phẳng trong không gian', 'Lines and planes in space'),
        L('g11b11', 'Hai đường thẳng song song', 'Parallel lines'),
        L('g11b12', 'Đường thẳng và mặt phẳng song song', 'A line parallel to a plane'),
        L('g11b13', 'Hai mặt phẳng song song', 'Parallel planes'),
        L('g11b14', 'Phép chiếu song song', 'Parallel projection'),
      ]),
      C('g11c5', 'Giới hạn. Hàm số liên tục', 'Limits and continuity', [
        L('g11b15', 'Giới hạn của dãy số', 'Limits of sequences'),
        L('g11b16', 'Giới hạn của hàm số', 'Limits of functions'),
        L('g11b17', 'Hàm số liên tục', 'Continuous functions'),
      ]),
      C('g11c6', 'Hàm số mũ và hàm số lôgarit', 'Exponential and logarithmic functions', [
        L('g11b18', 'Lũy thừa với số mũ thực', 'Real exponents'),
        L('g11b19', 'Lôgarit', 'Logarithms'),
        L('g11b20', 'Hàm số mũ và hàm số lôgarit', 'Exponential and logarithmic functions'),
        L('g11b21', 'Phương trình, bất phương trình mũ và lôgarit', 'Exponential and logarithmic equations', ['exp']),
      ]),
      C('g11c7', 'Quan hệ vuông góc trong không gian', 'Perpendicularity in space', [
        L('g11b22', 'Hai đường thẳng vuông góc', 'Perpendicular lines'),
        L('g11b23', 'Đường thẳng vuông góc với mặt phẳng', 'A line perpendicular to a plane'),
        L('g11b24', 'Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng', 'Orthogonal projection, line–plane angle'),
        L('g11b25', 'Hai mặt phẳng vuông góc', 'Perpendicular planes'),
        L('g11b26', 'Khoảng cách', 'Distances'),
        L('g11b27', 'Thể tích', 'Volumes'),
      ]),
      C('g11c8', 'Các quy tắc tính xác suất', 'Probability rules', [
        L('g11b28', 'Biến cố hợp, biến cố giao, biến cố độc lập', 'Union, intersection and independence'),
        L('g11b29', 'Công thức cộng xác suất', 'Addition rule'),
        L('g11b30', 'Công thức nhân xác suất cho hai biến cố độc lập', 'Multiplication rule for independent events'),
      ]),
      C('g11c9', 'Đạo hàm', 'Derivatives', [
        L('g11b31', 'Định nghĩa và ý nghĩa của đạo hàm', 'Meaning of the derivative'),
        L('g11b32', 'Các quy tắc tính đạo hàm', 'Differentiation rules'),
        L('g11b33', 'Đạo hàm cấp hai', 'Second derivatives'),
      ]),
    ]),
    G('g12', 'Lớp 12', 'Grade 12', [
      C('g12c1', 'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số', 'Using derivatives to study and graph functions', [
        L('g12b1', 'Tính đơn điệu và cực trị của hàm số', 'Monotonicity and extrema', ['monotonic', 'rational', 'extrema', 'quartic']),
        L('g12b2', 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số', 'Maximum and minimum values', ['minmax']),
        L('g12b3', 'Đường tiệm cận của đồ thị hàm số', 'Asymptotes'),
        L('g12b4', 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số', 'Studying and graphing functions', ['hyper']),
        L('g12b5', 'Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn', 'Derivatives in real-world problems'),
      ]),
      C('g12c2', 'Vectơ và hệ trục toạ độ trong không gian', 'Vectors and coordinates in space', [
        L('g12b6', 'Vectơ trong không gian', 'Vectors in space'),
        L('g12b7', 'Hệ trục toạ độ trong không gian', 'Coordinate system in space'),
        L('g12b8', 'Biểu thức toạ độ của các phép toán vectơ', 'Vector operations in coordinates'),
      ]),
      C('g12c3', 'Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm', 'Measures of spread for grouped data', [
        L('g12b9', 'Khoảng biến thiên và khoảng tứ phân vị', 'Range and interquartile range'),
        L('g12b10', 'Phương sai và độ lệch chuẩn', 'Variance and standard deviation'),
      ]),
      C('g12c4', 'Nguyên hàm và tích phân', 'Antiderivatives and integrals', [
        L('g12b11', 'Nguyên hàm', 'Antiderivatives'),
        L('g12b12', 'Tích phân', 'Definite integrals'),
        L('g12b13', 'Ứng dụng hình học của tích phân', 'Geometric uses of integrals'),
      ]),
      C('g12c5', 'Phương pháp toạ độ trong không gian', 'Coordinate methods in space', [
        L('g12b14', 'Phương trình mặt phẳng', 'Equations of planes'),
        L('g12b15', 'Phương trình đường thẳng trong không gian', 'Lines in space'),
        L('g12b16', 'Công thức tính góc trong không gian', 'Angles in space'),
        L('g12b17', 'Phương trình mặt cầu', 'Equations of spheres'),
      ]),
      C('g12c6', 'Xác suất có điều kiện', 'Conditional probability', [
        L('g12b18', 'Xác suất có điều kiện', 'Conditional probability'),
        L('g12b19', 'Công thức xác suất toàn phần và công thức Bayes', 'Total probability and Bayes'),
      ]),
    ]),
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = CURRICULUM;
  else root.Curriculum = CURRICULUM;
})(this);
