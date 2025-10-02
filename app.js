// GLOBAL VARIABLES AND CONSTANTS
let allEmployees = [];
let currentPage = 0;
const limit = 5;  //rows per page
let filteredData =[];

 // for viewing date in dd-mm-yyyy

    function formatDateToDDMMYYYY(dateString) {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}-${month}-${year}`;
    }

    function formatDateToDDMMYYYY(dateString){
    if (!dateString) return "";
    const [year,month,day] = dateString.split("-");
    return `${day}-${month}-${year}`;
    }



//Elements for Edit image change & to avoid redeclaration 

const editChangeBtn = document.getElementById("editChangeBtn");
const editImgUpload = document.getElementById("editImgUpload");
        
// Helper functions

function formatDate(dateString){
if (!dateString) return "";
const [year,month,day] = dateString.split("-");
return `${day}-${month}-${year}`;
}

function highlightMatch(text,query) {
    if (!query) return text;
    const regex = new RegExp(`(${query})`,"gi");
    return text.replace(regex,`<span style ="background-color:yellow;">$1</span>`);
}

// FETCH EMPLOYEES FROM BACKEND

async function getEmployees(){
    try{
    let response = await fetch('http://localhost:3000/employees')
    const data = await response.json()
    allEmployees = data;
    filteredData = data;
    renderEmployees(filteredData);
    generatePaginationButtons();
    }
    catch(error){
        console.error('Error fetching employee data',error)
    }
    
}

// RENDER EMPLOYEE TABLE

// function renderEmployees(data)
    const renderEmployees = (data) => {
          const tableBody = document.getElementById("tBody");
                let rows = "";
                //current page 0 ---  0,1,2
                //start 0, end 3
                //current page -start 3, end 4

                const start = currentPage * limit;
                const end = start + limit;
                const pageData = data.slice(start,end);
                const query = document.getElementById("searchInput").value.toLowerCase();

                if(data.length == 0){
                    tableBody.innerHTML=`
                    <tr>
                        <td colspan="7" style="text-align:center; color:red; font-weight:bold;">
                            No Data Found
                        </td>
                    </tr>
                    `;
                    return;
                }

        // for(let i = 0; i< data.length; i++){
        //     let employee = data[i];

 

    pageData.forEach((employee, index) => {
            rows += `
                <tr>
                    <td>${start+index+1}</td>
                    <td>${employee.salutation}.${employee.firstName} ${employee.lastName}</td>
                    <td>${employee.email}</td>
                    <td>${employee.phone}</td>
                    <td>${employee.gender}</td>
                    <td>${formatDate(employee.dob)}</td>
                    <td>${employee.country}</td>
                    <td class="text-end">
                        <div class="dropdown">
                            <i class="bi bi-three-dots-vertical" role="button" data-bs-toggle="dropdown" aria-expanded="false" style="cursor:pointer;"></i>
                            <ul class="dropdown-menu dropdown-menu-end">
                                <li><button class="dropdown-item" data-action="view" data-id="${employee.id}">View</button></li>
                                <li><button class="dropdown-item" data-action="edit" data-id="${employee.id}">Edit</button></li>
                                <li><button class="dropdown-item text-danger" data-action="delete" data-id="${employee.id}">Delete</button></li>
                            </ul>
                        </div>
                    </td>
                </tr>
            `;
    });
        tableBody.innerHTML = rows;
    };

// EVENT FOR VIEW,EDIT,DELETE

        let employeeIdToDelete = null;

        document.addEventListener("click", function (e) {
            if (e.target.classList.contains("dropdown-item")){
                const action = e.target.dataset.action;
                const employeeId = e.target.dataset.id;

                if (action === "view"){
                    showEmployeeDetails(employeeId);
                }else if (action === "edit") {
                    openEditModal(employeeId);
                } else if (action === "delete"){
                    employeeIdToDelete = employeeId;

                    // Show the delete confirmation modal
                    const deleteModalEl = document.getElementById("deleteModal");
                    const deleteModal = new bootstrap.Modal(deleteModalEl);
                    deleteModal.show();
                }
            }
        });
    

        // DELETE EMPLOYEE
        document.getElementById("confirmDelete").addEventListener("click",async () => {
            if(!employeeIdToDelete) return;

            try {
                const response = await fetch(`http://localhost:3000/employees/${employeeIdToDelete}`,{
                    method:"DELETE",
                });

                if (!response.ok){
                    throw new Error("Failed to delete employee");
                }

                const deleteModalEl = document.getElementById("deleteModal");
                const deleteModal = bootstrap.Modal.getInstance(deleteModalEl);
                deleteModal.hide();

                alert("Employee deleted successfully.");

                getEmployees();

            } catch (error){
                console.error("Error deleting employee:",error);
                alert("Failed to delete employee. Please check backend connection.");
            }
        });

        // CANCEL DELETE

        document.getElementById("cancelDelete").addEventListener("click", () => {
            employeeIdToDelete = null;
            const deleteModalEl = document.getElementById("deleteModal");
            const deleteModal = bootstrap.Modal.getInstance(deleteModalEl);
            deleteModal.hide();
        });

        // VIEW EMPLOYEE DETAILS

        async function showEmployeeDetails(employeeId){
            document.getElementById("mainSection").style.display = "none";
            document.getElementById("employeeDetailsPage").style.display = "block";

            try{
                const response = await fetch(`http://localhost:3000/employees/${employeeId}`);

                if(!response.ok) {
                    throw new error("Failed to fetch employee details");
                }

                const employee = await response.json();
                console.log("Fetched employee:",employee);

                if(!employee || Object.keys(employee).length === 0) {
                    document.getElementById("employeeDetails").innerHTML = "<p>Employee not found</p>";
                    return;
                }

                // update profile image
                const viewProfileImage = document.getElementById("viewProfileImage");
                if (employee.avatar){
                    viewProfileImage.src = employee.avatar.startsWith("http")
                    ? employee.avatar
                    : `http://localhost:3000/avatars/${employee.avatar}`;
                } else {
                    viewProfileImage.src = "profile-men.svg";
                }

                // update name,email
                document.querySelector("#employeeDetails .employee-header h5").innerText =
                `${employee.salutation} ${employee.firstName} ${employee.lastName}`;
                document.querySelector("#employeeDetails .employee-header p").innerText = employee.email;

                // upadate other details
                const employeeItems = document.querySelectorAll("#employeeDetails .employee-item");
                employeeItems[0].innerHTML = `<strong>Gender</strong> ${employee.gender}`;
                employeeItems[1].innerHTML = `<strong>Date of Birth</strong> ${formatDateToDDMMYYYY(employee.dob)}`;
                employeeItems[2].innerHTML = `<strong>Mobile Number</strong> ${employee.phone}`;
                employeeItems[3].innerHTML = `<strong>Qualifications</strong> ${employee.qualifications || ""}`;
                employeeItems[4].innerHTML = `<strong>UserName</strong> ${employee.username}`;
                employeeItems[5].innerHTML = `<strong>Address</strong> ${employee.address}`;
            }  catch (error) {
                console.error("Error fetching employee:",error);
                document.getElementById("employeeDetails").innerHTML = "<p>Error loading Details</p>";
            }
          }

        //   BACK FROM VIEW

        document.getElementById("backBtn").addEventListener("click", function (){
            document.getElementById("employeeDetailsPage").style.display="none";
            document.getElementById("mainSection").style.display="block";
        });

        // for edit modal date issue

            function toInputDate(dateString) {
            if (!dateString) return "";
            const [day, month, year] = dateString.split("-");
            return `${year}-${month}-${day}`;  // HTML input type="date" needs this format
        }



        //EDIT EMPLOYEE PAGE

        function openEditModal(employeeId){
            fetch(`http://localhost:3000/employees/${employeeId}`)
            .then(res => res.json())
            .then(emp => {
                document.getElementById("editSalutation").value = emp.salutation;
                document.getElementById("editFirstName").value = emp.firstName;
                document.getElementById("editLastName").value = emp.lastName;
                document.getElementById("editUserName").value = emp.username;
                document.getElementById("editPassword").value = emp.password;
                document.getElementById("editEmail").value = emp.email;
                document.getElementById("editPhone").value = emp.phone;
                document.getElementById("editDob").value = toInputDate(emp.dob);
                document.querySelector(`input[name="editGender"][value="${emp.gender}"]`).checked = true;
                document.getElementById("editAddress").value = emp.address;
                document.getElementById("editQualification").value = emp.qualifications;
                document.getElementById("editCountry").value = emp.country;
                document.getElementById("editState").value = emp.state;
                document.getElementById("editCity").value = emp.city;
                document.getElementById("editPin").value = emp.pin;

                // show current avatar if available

                
                if(emp.avatar){
                    editProfileImage.src = `http://localhost:3000/avatars/${emp.avatar}?t=${new Date().getTime()}`;
                }else{
                    editProfileImage.src ="profile-men.svg";
                }



                // save employee id in form for later use

                document.getElementById("editEmployeeForm").dataset.id = emp.id;

                // show edit page

                document.getElementById("mainSection").style.display="none";
                document.getElementById("employeeDetailsPage").style.display="none";
                document.getElementById("editEmployeePage").style.display="block";
    })
            .catch(err => console.error("Error fetching employee:",err));
        }




        //save edited details

        document.getElementById("editEmployeeForm").addEventListener("submit", async function(e) {
            e. preventDefault();
            const employeeId = document.getElementById("editEmployeeForm").dataset.id;

            if(!employeeId){
                alert("Employee ID is missing. Cannot update record.");
                return;
            }


            const updatedEmployee = {
                salutation: document.getElementById("editSalutation").value,
                firstName: document.getElementById("editFirstName").value,
                lastName: document.getElementById("editLastName").value,
                username: document.getElementById("editUserName").value,
                password: document.getElementById("editPassword").value,
                email : document.getElementById("editEmail").value,
                phone: document.getElementById("editPhone").value,
                dob: formatDateToDDMMYYYY(document.getElementById("editDob").value),
                gender: document.querySelector('input[name="editGender"]:checked').value,
                address: document.getElementById("editAddress").value,
                qualifications:document.getElementById("editQualification").value,
                country: document.getElementById("editCountry").value,
                state: document.getElementById("editState").value,
                city: document.getElementById("editCity").value,
                pin: document.getElementById("editPin").value,
            };

            try{
                const response = await fetch(`http://localhost:3000/employees/${employeeId}`, {
                method: "PUT",
                headers:{"Content-Type": "application/json"},
                body:JSON.stringify(updatedEmployee),
            });

            if(!response.ok){
                const errData = await response.json();
                throw new Error(errData.errors ? errData.errors.join(",") : "Failed to update employee");
            }


            if(editImgUpload.files.length > 0){
                const formData = new FormData();
                formData.append("avatar", editImgUpload.files[0]);

            const avatarResponse = await fetch(`http://localhost:3000/employees/${employeeId}/avatar`, {
                method:"POST",
                body:formData
            });

            const avatarData = await avatarResponse.json();

            if(avatarResponse.ok && avatarData.avatar){
                editProfileImage.src =`http://localhost:3000/avatars/${avatarData.avatar}?t=${new Date().getTime()}`;
            }

            editImgUpload.value ="";
        }

            

            alert("Employee details updated successfully.")
            document.getElementById("editEmployeePage").style.display = "none";
            document.getElementById("mainSection").style.display = "block";
        
            getEmployees();
            } catch (err) {
                console.error("Error updating employee:",err);
                alert("Failed to update employee details.")
            }
            });

            // back edit

            document.getElementById("backBtnEdit").addEventListener("click", function () {
                document.getElementById("editEmployeePage").style.display = "none";
                document.getElementById("mainSection").style.display = "block";
            });

            // close btn

            document.getElementById("closeEditPage").addEventListener("click", function() {
                document.getElementById("editEmployeePage").style.display = "none";
                document.getElementById("mainSection").style.display = "block";
            })

            // cancel edit

            document.getElementById("cancelEditBtn").addEventListener("click", function () {
            document.getElementById("editEmployeePage").style.display = "none";
            document.getElementById("mainSection").style.display = "block";
            });


            // PAGINATION

    function generatePaginationButtons(){
    const pagination = document.getElementById('pagination');
    pagination.innerHTML ="";
    const totalPages =Math.ceil(filteredData.length/limit);

    for(let i=0; i < totalPages; i++){
        const button = document.createElement("button");
        button.textContent = i+ 1;
        
        button.classList.add('btn','btn-outline-primary');

        button.addEventListener ('click',() =>{
            currentPage = i;
            renderEmployees(filteredData)
            });
            pagination.appendChild(button);
        
    }
}
// SEARCH EMPLOYEE

function searchEmployees(query){
    return allEmployees.filter(emp => 
        emp.firstName.toLowerCase().includes(query) ||
        emp.lastName.toLowerCase().includes(query)  ||
        emp.email.toLowerCase().includes(query)
    )
}

document.getElementById("searchInput").addEventListener("input",(e)  => {
    const query = e.target.value.toLowerCase().trim();
    filteredData = searchEmployees(query);
    currentPage=0;
    renderEmployees(filteredData);
    generatePaginationButtons();
})

// ADD EMPLOYEE (MODAL WITH SAVE)

document.addEventListener("DOMContentLoaded", function() {
    const addEmployeeBtn = document.getElementById("addEmployeeBtn");
    const basicDetailsModalEl = document.getElementById("basicDetailsModal");
    const closeModalBtn =document.getElementById("closeModalBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    

    // open file picker when "Change" button is clicked
    editChangeBtn.addEventListener("click", () => {
        editImgUpload.click();
    });

    // show preview immediately when a new file is selected
    editImgUpload.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                editProfileImage.src = e.target.result; // preview selected image
            };
            reader.readAsDataURL(file);
        }
    });
    
    const basicDetailsModal = new bootstrap.Modal(basicDetailsModalEl, {
        backdrop:"static" // prevent closing when clicking outside
    });

    addEmployeeBtn.addEventListener("click", function() {
        const basicDetailsForm = document.getElementById("basicDetailsForm");
        basicDetailsForm.reset();
        basicDetailsModal.show();
    });

    closeModalBtn.addEventListener("click", function() {
        basicDetailsModal.hide();
    });

    cancelBtn.addEventListener("click", function() {
        basicDetailsModal.hide();
    });

    document.getElementById("basicDetailsModal").addEventListener("hidden.bs.modal", () => {
        document.body.focus();
    }); //for removing the warning in console

    
    // SAVE NEW EMPLOYEE

document.getElementById("saveEmployeeBtn").addEventListener("click",async (event) => {
    event.preventDefault(); //stops pagerefresh

    
    const employeeData={
        salutation:document.getElementById("salutation").value.trim(),
        firstName:document.getElementById("firstName").value.trim(),
        lastName:document.getElementById("lastName").value.trim(),
        email:document.getElementById("email").value.trim(),
        phone:document.getElementById("phoneNumber").value.trim(),
        dob:document.getElementById("dob").value.trim(),
        gender:document.querySelector('input[name="gender"]:checked')?.value || "",
        address:document.getElementById("address").value.trim(),
        qualifications:document.getElementById("qualification").value.trim(),
        country:document.getElementById("country").value,
        state:document.getElementById("state").value,
        city:document.getElementById("city").value,
        pin:document.getElementById("pin").value,
        

        username:"user",
        password:"default123"
    };

    // field validation
    if(!employeeData.firstName.trim() || !employeeData.lastName.trim() || !employeeData.email.trim() || !employeeData.qualifications.trim()) {
        alert("Please fill in all the required fields.");
        return;
    }

    // email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(employeeData.email)){
        alert("Please enter valid email address.");
        return;
    }

    // Format dob
    if(employeeData.dob){ 
        const[year,month,day] = employeeData.dob.split("-"); 
        employeeData.dob = `${day}-${month}-${year}`; 
    }



    try{
        // save employee first
        const response = await fetch("http://localhost:3000/employees", {
            method: "POST",
            headers:{ "Content-Type": "application/json"},
            body: JSON.stringify(employeeData)
        });

        if(!response.ok) throw new Error("Failed to save employee");

        const savedEmployee = await response.json();
        console.log("Employee added:",savedEmployee);

        // upload image if selected 
        const imgUpload = document.getElementById("imgUpload");
        if(imgUpload && imgUpload.files.length > 0 ) {
            const formData = new FormData();
            formData.append("avatar", imgUpload.files[0]);

            const imgResponse = await fetch (`http://localhost:3000/employees/${savedEmployee.id}/avatar`, {
                method:"POST",
                body:formData
            });

            if(!imgResponse.ok){
                alert("Employee added, but image upload failed.");
            } else {
                console.log("Image uploaded successfully");
            }
        }

        // close modal and refresh list

        const basicDetailsModal = bootstrap.Modal.getInstance(document.getElementById("basicDetailsModal"));
        basicDetailsModal.hide();
        getEmployees();
    }catch(error){
        console.error(error);
        alert("Failed to save employee.Please check backend connection.")
    }
});

getEmployees();

});

   



